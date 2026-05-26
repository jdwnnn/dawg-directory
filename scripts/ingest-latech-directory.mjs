import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const DIRECTORY_URL = 'https://www.latech.edu/directory/index.php'
const SOURCE_NAME = 'Louisiana Tech University Directory'

main().catch(error => {
  console.error(error)
  process.exit(1)
})

async function main() {
  const env = loadEnv()
  const supabaseUrl = env.VITE_SUPABASE_URL
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY
  const dryRun = process.argv.includes('--dry-run')

  if (!dryRun && (!supabaseUrl || !serviceRoleKey)) {
    throw new Error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env')
  }

  const limit = readLimitArg()

  if (dryRun) {
    const html = await fetchText(DIRECTORY_URL)
    const allRecords = parseDirectory(html)
    const records = allRecords.slice(0, limit ?? 10)
    console.log(`Parsed ${allRecords.length} records from ${DIRECTORY_URL}`)
    console.log(`Showing ${records.length} sample records.`)
    console.table(records.map(record => ({
      name: record.fullName,
      title: record.title,
      email: record.email,
      phone: record.phone,
      office: record.office,
      confidence: scoreRecord(record),
    })))
    return
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })

  const source = await upsertSource(supabase)
  const batch = await createBatch(supabase, source.id)

  try {
    const html = await fetchText(DIRECTORY_URL)
    const records = parseDirectory(html).slice(0, limit ?? undefined)
    const department = await upsertDirectoryDepartment(supabase, source.id, batch.id)
    const tags = await loadTags(supabase)

    let imported = 0
    let flagged = 0

    for (const record of records) {
      const confidenceScore = scoreRecord(record)
      const verificationStatus = confidenceScore >= 0.8 ? 'verified' : 'needs_review'

      if (verificationStatus === 'needs_review') flagged += 1

      const { data: staff, error } = await supabase
        .from('staff')
        .upsert(
          {
            first_name: record.firstName,
            last_name: record.lastName,
            title: record.title,
            department_id: department.id,
            email: record.email,
            phone: nullIfNA(record.phone),
            office_location: nullIfNA(record.office),
            image_url: record.imageUrl,
            bio: studentFriendlyDescription(record),
            is_active: true,
            source_id: source.id,
            source_url: DIRECTORY_URL,
            import_batch_id: batch.id,
            external_key: `latech-directory:${record.email.toLowerCase()}`,
            last_verified_at: new Date().toISOString(),
            confidence_score: confidenceScore,
            verification_status: verificationStatus,
          },
          { onConflict: 'external_key' }
        )
        .select('id')
        .single()

      if (error) throw new Error(`Failed to upsert ${record.email}: ${error.message}`)
      imported += 1

      const tagIds = inferTags(record, tags)
      if (staff?.id && tagIds.length > 0) {
        await supabase
          .from('staff_tags')
          .upsert(tagIds.map(tag_id => ({ staff_id: staff.id, tag_id })), {
            onConflict: 'staff_id,tag_id',
          })
      }
    }

    await supabase
      .from('import_batches')
      .update({
        completed_at: new Date().toISOString(),
        status: 'completed',
        records_found: records.length,
        records_imported: imported,
        records_flagged: flagged,
      })
      .eq('id', batch.id)

    console.log(`Imported ${imported} real Louisiana Tech directory records.`)
    console.log(`Flagged ${flagged} records for review.`)
  } catch (error) {
    await supabase
      .from('import_batches')
      .update({
        completed_at: new Date().toISOString(),
        status: 'failed',
        error_message: error instanceof Error ? error.message : String(error),
      })
      .eq('id', batch.id)
    throw error
  }
}

function loadEnv() {
  const envPath = new URL('../.env', import.meta.url)
  if (!existsSync(envPath)) return process.env

  const file = readFileSync(envPath, 'utf8')
  const parsed = { ...process.env }

  for (const line of file.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const index = trimmed.indexOf('=')
    if (index === -1) continue
    const key = trimmed.slice(0, index).trim()
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, '')
    parsed[key] = value
  }

  return parsed
}

function readLimitArg() {
  const arg = process.argv.find(item => item.startsWith('--limit='))
  if (!arg) return null
  const value = Number(arg.split('=')[1])
  return Number.isFinite(value) && value > 0 ? value : null
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      'user-agent': 'DawgDirectory student project contact indexer; source-attributed public page fetch',
    },
  })

  if (!response.ok) {
    throw new Error(`Fetch failed for ${url}: ${response.status} ${response.statusText}`)
  }

  return response.text()
}

async function upsertSource(supabase) {
  const { data, error } = await supabase
    .from('data_sources')
    .upsert(
      {
        name: SOURCE_NAME,
        source_url: DIRECTORY_URL,
        source_type: 'official_directory',
        is_active: true,
      },
      { onConflict: 'source_url' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

async function createBatch(supabase, sourceId) {
  const label = `Official Directory Sync ${new Date().toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })}`

  const { data, error } = await supabase
    .from('import_batches')
    .insert({ source_id: sourceId, label, status: 'running' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

async function upsertDirectoryDepartment(supabase, sourceId, batchId) {
  const { data, error } = await supabase
    .from('departments')
    .upsert(
      {
        name: 'Louisiana Tech University Directory',
        slug: 'louisiana-tech-directory',
        short_name: 'Directory',
        description: 'Official public Louisiana Tech faculty and staff directory records.',
        overview: 'Imported from the official Louisiana Tech University directory. Department-specific enrichment can be layered in from official department pages.',
        location: 'Louisiana Tech University',
        website_url: DIRECTORY_URL,
        is_featured: true,
        sort_order: 1,
        source_id: sourceId,
        source_url: DIRECTORY_URL,
        import_batch_id: batchId,
        last_verified_at: new Date().toISOString(),
        confidence_score: 0.95,
        verification_status: 'verified',
      },
      { onConflict: 'slug' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

async function loadTags(supabase) {
  const { data, error } = await supabase.from('tags').select('id, slug')
  if (error) throw new Error(error.message)
  return new Map((data ?? []).map(tag => [tag.slug, tag.id]))
}

function parseDirectory(html) {
  const cardRecords = parseFacultyCards(html)
  if (cardRecords.length > 0) return cardRecords

  const entries = html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<\/(p|div|li|h\d|article|section|a)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .split(/\n+/)
    .map(line => decodeEntities(line).replace(/\s+/g, ' ').trim())
    .filter(Boolean)

  const records = []
  const seenEmails = new Set()

  for (let index = 0; index < entries.length; index += 1) {
    const emailMatch = entries[index].match(/Email:\s*([A-Z0-9._%+-]+@latech\.edu)/i)
    if (!emailMatch) continue

    const email = emailMatch[1].toLowerCase()
    if (seenEmails.has(email)) continue

    const window = entries.slice(Math.max(0, index - 8), index + 1)
    const phone = findValue(window, /^Phone:\s*(.+)$/i)
    const office = findValue(window, /^Office:\s*(.+)$/i)
    const officeLineIndex = window.findIndex(line => /^Office:/i.test(line))
    const title = findTitle(window, officeLineIndex)
    const name = findName(window, title)

    if (!name || !email) continue

    const { firstName, lastName } = splitName(name)
    if (!firstName || !lastName) continue

    seenEmails.add(email)
    records.push({
      firstName,
      lastName,
      fullName: name,
      title: title || 'Louisiana Tech faculty or staff',
      office,
      phone,
      email,
      imageUrl: null,
    })
  }

  return records
}

function parseFacultyCards(html) {
  const records = []
  const seenEmails = new Set()
  const cardPattern = /<div class="facultyCard">([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi

  for (const match of html.matchAll(cardPattern)) {
    const card = match[1]
    const name = extractHtmlValue(card, /<a class="facultyName"[^>]*>([\s\S]*?)<\/a>/i)
    const title = extractClassText(card, 'position')
    const office = extractClassText(card, 'location').replace(/^Office:\s*/i, '')
    const phone = extractClassText(card, 'phone').replace(/^Phone:\s*/i, '')
    const email = extractHtmlValue(card, /mailto:([^"]+@LATech\.edu)/i)?.toLowerCase()
    const imageSrc = extractAttribute(card, /<img[^>]+src="([^"]+)"/i)
    const imageUrl = imageSrc?.startsWith('http')
      ? imageSrc
      : imageSrc
        ? new URL(imageSrc, 'https://www.latech.edu').toString()
        : null

    if (!name || !email || seenEmails.has(email)) continue

    const { firstName, lastName } = splitName(name)
    if (!firstName || !lastName) continue

    seenEmails.add(email)
    records.push({
      firstName,
      lastName,
      fullName: name,
      title: title || 'Louisiana Tech faculty or staff',
      office,
      phone,
      email,
      imageUrl,
    })
  }

  return records
}

function extractHtmlValue(html, pattern) {
  const match = html.match(pattern)
  if (!match) return null
  return decodeEntities(match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
}

function extractClassText(html, className) {
  const pattern = new RegExp(`<div class="${className}">([\\s\\S]*?)<\\/div>`, 'i')
  return extractHtmlValue(html, pattern) ?? ''
}

function extractAttribute(html, pattern) {
  const match = html.match(pattern)
  return match ? decodeEntities(match[1]) : null
}

function findValue(lines, pattern) {
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const match = lines[index].match(pattern)
    if (match) return match[1]
  }
  return null
}

function findTitle(lines, officeLineIndex) {
  const maxIndex = officeLineIndex === -1 ? lines.length - 2 : officeLineIndex - 1
  for (let index = maxIndex; index >= 0; index -= 1) {
    const line = lines[index]
    if (!line || isDirectoryNoise(line) || /^Phone:|^Email:|^Office:/i.test(line)) continue
    return line
  }
  return ''
}

function findName(lines, title) {
  const titleIndex = lines.lastIndexOf(title)
  const maxIndex = titleIndex === -1 ? lines.length - 1 : titleIndex - 1
  for (let index = maxIndex; index >= 0; index -= 1) {
    const line = lines[index]
    if (!line || isDirectoryNoise(line) || /^Phone:|^Email:|^Office:/i.test(line)) continue
    if (line.length > 80 || /\d/.test(line)) continue
    return line.replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, '').trim()
  }
  return ''
}

function isDirectoryNoise(value) {
  return [
    'Directory',
    'Search Name',
    'Department Listing',
    'Reset Filter',
    'No results match your selection.',
    'Please try another.',
  ].includes(value)
}

function splitName(name) {
  const parts = name.split(/\s+/).filter(Boolean)
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts.at(-1) ?? '',
  }
}

function nullIfNA(value) {
  if (!value || /^n\/a$/i.test(value.trim())) return null
  return value.trim()
}

function scoreRecord(record) {
  let score = 0.72
  if (record.email) score += 0.1
  if (record.title) score += 0.06
  if (nullIfNA(record.office)) score += 0.04
  if (nullIfNA(record.phone)) score += 0.04
  return Math.min(0.96, Number(score.toFixed(3)))
}

function inferTags(record, tags) {
  const text = `${record.title} ${record.office ?? ''}`.toLowerCase()
  const slugs = []

  if (/advisor|advising|degree|curriculum/.test(text)) slugs.push('academic-advising')
  if (/financial aid|scholarship|finaid|fafsa/.test(text)) slugs.push('financial-aid')
  if (/scholarship/.test(text)) slugs.push('scholarships')
  if (/registrar|registration|transcript|graduation/.test(text)) slugs.push('registration')
  if (/housing|residential|residence/.test(text)) slugs.push('housing')
  if (/parking|police/.test(text)) slugs.push('parking')
  if (/information technology|web developer|software|workday|technology/.test(text)) slugs.push('it-support')
  if (/career|internship/.test(text)) slugs.push('career-services')
  if (/graduate/.test(text)) slugs.push('graduate-school')
  if (/health|counseling/.test(text)) slugs.push('student-health')
  if (/cyber/.test(text)) slugs.push('cybersecurity')

  return [...new Set(slugs)].map(slug => tags.get(slug)).filter(Boolean)
}

function studentFriendlyDescription(record) {
  const title = record.title || 'Louisiana Tech faculty or staff'
  return `${record.fullName} is listed by Louisiana Tech as ${title}. Contact details are imported from the official university directory and should be verified against the linked source before high-stakes decisions.`
}

function decodeEntities(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8217;|&#039;|&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&quot;/g, '"')
    .replace(/&#038;/g, '&')
}
