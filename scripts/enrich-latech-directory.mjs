import { readFileSync, existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

const DIRECTORY_URL = 'https://www.latech.edu/directory/index.php'

const BROAD_CLASSES = new Set([
  'cell',
  'mix',
  'college-of-applied-and-natural-sciences',
  'college-of-business',
  'college-of-education-and-human-sciences',
  'college-of-engineering-and-science',
  'college-of-liberal-arts',
])

const DEPARTMENT_OVERRIDES = {
  'college-of-applied-and-natural-sciences': {
    name: 'College of Applied and Natural Sciences',
    short_name: 'ANS',
    website_url: 'https://ans.latech.edu/',
    icon: 'book-open',
    color: '#2D3F6B',
  },
  'college-of-business': {
    name: 'College of Business',
    short_name: 'Business',
    website_url: 'https://business.latech.edu/',
    icon: 'briefcase',
    color: '#8B001F',
  },
  'college-of-education-and-human-sciences': {
    name: 'College of Education and Human Sciences',
    short_name: 'CEHS',
    website_url: 'https://education.latech.edu/',
    icon: 'graduation-cap',
    color: '#1A2744',
  },
  'college-of-engineering-and-science': {
    name: 'College of Engineering and Science',
    short_name: 'COES',
    website_url: 'https://coes.latech.edu/',
    icon: 'cpu',
    color: '#0F1F3D',
  },
  'college-of-liberal-arts': {
    name: 'College of Liberal Arts',
    short_name: 'COLA',
    website_url: 'https://liberalarts.latech.edu/',
    icon: 'palette',
    color: '#243557',
  },
  'financial-aid-loanssap': {
    name: 'Financial Aid - Loans and SAP',
    short_name: 'Financial Aid',
    phone: '318.257.2641',
    email: 'TechAid@LATech.edu',
    location: 'Keeny Hall 237',
    website_url: 'https://www.latech.edu/student-life/financial-aid/',
    icon: 'landmark',
    color: '#8B001F',
  },
  'patrolinvestigations': {
    name: 'University Police - Patrol and Investigations',
    short_name: 'University Police',
    phone: '318.257.4018',
    location: 'South Hall',
    website_url: 'https://www.latech.edu/student-life/student-support-and-resources/university-police/parking-regulations.php',
    icon: 'shield',
    color: '#1A2744',
  },
  'student-services-and-academic-support': {
    name: 'Student Services and Academic Support',
    short_name: 'Student Support',
    website_url: 'https://www.latech.edu/current-students/',
    icon: 'life-buoy',
    color: '#2D3F6B',
  },
  'enterprise-systems': {
    name: 'Enterprise Systems',
    short_name: 'Enterprise Systems',
    email: 'HelpDesk@LATech.edu',
    phone: '318.257.5300',
    location: 'Wyly Tower',
    website_url: 'https://helpdesk.latech.edu/',
    icon: 'monitor',
    color: '#0F1F3D',
  },
  'registrars-office': {
    name: "Registrar's Office",
    short_name: 'Registrar',
    email: 'Registrar@LATech.edu',
    phone: '318.257.2176',
    website_url: 'https://www.latech.edu/current-students/registrar-office/',
    icon: 'clipboard-list',
    color: '#243557',
  },
  'residential-life': {
    name: 'Residential Life',
    short_name: 'Housing',
    email: 'Housing@LATech.edu',
    phone: '318.257.4917',
    website_url: 'https://www.latech.edu/student-life/residential-life/',
    icon: 'home',
    color: '#2D3F6B',
  },
}

const OFFICE_DEPARTMENTS = [
  {
    name: 'Financial Aid',
    slug: 'financial-aid',
    short_name: 'Financial Aid',
    description: 'FAFSA, scholarships, loans, financial aid eligibility, award packages, and satisfactory academic progress routing.',
    overview: 'Use this office for FAFSA questions, aid offers, scholarship renewal, loans, and financial-aid documentation.',
    location: 'Keeny Hall 237',
    phone: '318.257.2641',
    email: 'TechAid@LATech.edu',
    website_url: 'https://www.latech.edu/student-life/financial-aid/',
    icon: 'landmark',
    color: '#8B001F',
    is_featured: true,
    sort_order: 2,
  },
  {
    name: 'University Police and Traffic Office',
    slug: 'university-police-traffic-office',
    short_name: 'Police / Parking',
    description: 'Parking permits, parking tickets, traffic regulations, visitor parking, and campus police support.',
    overview: 'For parking citations, permits, visitor parking, and campus traffic questions, start with University Police or the Traffic Office.',
    location: 'South Hall / Traffic Office',
    phone: '318.257.4018',
    website_url: 'https://www.latech.edu/student-life/student-support-and-resources/university-police/parking-regulations.php',
    icon: 'shield',
    color: '#1A2744',
    is_featured: true,
    sort_order: 3,
  },
  {
    name: "Registrar's Office",
    slug: 'registrar',
    short_name: 'Registrar',
    description: 'Registration, holds, transcripts, graduation records, schedule changes, and academic records.',
    overview: 'Use the Registrar for class registration, transcripts, degree audit and records questions, graduation, and academic holds.',
    location: 'Louisiana Tech University',
    phone: '318.257.2176',
    email: 'Registrar@LATech.edu',
    website_url: 'https://www.latech.edu/current-students/registrar-office/',
    icon: 'clipboard-list',
    color: '#243557',
    is_featured: true,
    sort_order: 4,
  },
  {
    name: 'Residential Life',
    slug: 'residential-life',
    short_name: 'Housing',
    description: 'Housing applications, residence halls, room issues, move-in, and residential student support.',
    overview: 'Use Residential Life for dorm assignments, room issues, housing questions, move-in, and residence hall support.',
    location: 'Louisiana Tech University',
    phone: '318.257.4917',
    email: 'Housing@LATech.edu',
    website_url: 'https://www.latech.edu/student-life/residential-life/',
    icon: 'home',
    color: '#2D3F6B',
    is_featured: true,
    sort_order: 5,
  },
  {
    name: 'IT Help Desk',
    slug: 'it-help-desk',
    short_name: 'IT Help',
    description: 'Account access, email, Wi-Fi, Moodle, campus technology, and technical support.',
    overview: 'Use the IT Help Desk for campus account access, Wi-Fi, email, Moodle, and technology problems.',
    location: 'Louisiana Tech University',
    phone: '318.257.5300',
    email: 'HelpDesk@LATech.edu',
    website_url: 'https://helpdesk.latech.edu/',
    icon: 'monitor',
    color: '#0F1F3D',
    is_featured: true,
    sort_order: 6,
  },
  {
    name: 'Counseling Services',
    slug: 'counseling-services',
    short_name: 'Counseling',
    description: 'Mental health counseling, crisis support, anxiety, depression, relationship concerns, and wellness support.',
    overview: 'Counseling Services supports student mental health and wellness through counseling, crisis support, referrals, and outreach.',
    location: 'Keeny Hall 310',
    phone: '318.257.2488',
    email: 'Counseling@LATech.edu',
    website_url: 'https://www.latech.edu/student-life/student-support-and-resources/counseling-services/about-us.php',
    icon: 'heart-pulse',
    color: '#2D0A1A',
    is_featured: true,
    sort_order: 7,
  },
  {
    name: 'College of Business Student Success',
    slug: 'college-of-business-student-success',
    short_name: 'Business Advising',
    description: 'College of Business advising, academic support, course planning, recovery, and student success routing.',
    overview: 'Use this office for College of Business advising, degree planning, academic recovery, supplemental advising, and business student support.',
    location: 'College of Business',
    website_url: 'https://business.latech.edu/academic-support-advising/',
    icon: 'briefcase',
    color: '#8B001F',
    is_featured: true,
    sort_order: 8,
  },
  {
    name: 'Student Accounts',
    slug: 'student-accounts',
    short_name: 'Billing',
    description: 'Tuition, billing, refunds, balances, payments, and student account questions.',
    overview: 'Use Student Accounts for tuition bills, refunds, account balances, payments, and cashier questions.',
    location: 'Louisiana Tech University',
    phone: '318.257.4325',
    email: 'Cashier@LATech.edu',
    website_url: 'https://www.latech.edu/contact/',
    icon: 'receipt',
    color: '#243557',
    is_featured: true,
    sort_order: 9,
  },
]

const SERVICES = [
  ['FAFSA Help', 'Questions about FAFSA, federal aid forms, aid status, and required financial aid documents.', 'financial-aid', ['fafsa', 'financial-aid']],
  ['Scholarship Help', 'Scholarship renewal, scholarship portal questions, lost scholarship concerns, and award eligibility.', 'financial-aid', ['scholarships', 'financial-aid']],
  ['Parking Tickets and Citations', 'Parking tickets, appeals, fines, campus traffic rules, and citation questions.', 'university-police-traffic-office', ['parking']],
  ['Parking Permits', 'Student parking permits, visitor permits, commuter parking, and vehicle registration.', 'university-police-traffic-office', ['parking']],
  ['Registration and Holds', 'Registration issues, add/drop, enrollment, schedule questions, and academic holds.', 'registrar', ['registration']],
  ['Transcripts', 'Official transcript requests and academic record questions.', 'registrar', ['transcripts', 'registration']],
  ['Housing Issues', 'Dorm concerns, room assignments, housing applications, and residence hall support.', 'residential-life', ['housing', 'residential-life']],
  ['Wi-Fi, Email, and Tech Help', 'Campus accounts, email, Wi-Fi, Moodle, and technology support.', 'it-help-desk', ['it-support']],
  ['Counseling Appointment', 'Mental health support, crisis help, counseling appointments, anxiety, depression, and wellness concerns.', 'counseling-services', ['student-health']],
  ['College of Business Advising', 'Business major advising, degree planning, academic support, and College of Business student success.', 'college-of-business-student-success', ['academic-advising', 'career-services']],
  ['Tuition and Billing', 'Tuition payments, refunds, balances, fees, and student account questions.', 'student-accounts', ['tuition-billing']],
]

main().catch(error => {
  console.error(error)
  process.exit(1)
})

async function main() {
  const env = loadEnv()
  const supabase = createClient(env.VITE_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  })

  const source = await upsertSource(supabase)
  const batch = await createBatch(supabase, source.id)
  const html = await fetch(DIRECTORY_URL).then(response => response.text())
  const cards = parseCards(html)
  const tagMap = await getTagMap(supabase)
  const departmentMap = new Map()

  for (const dept of OFFICE_DEPARTMENTS) {
    const saved = await upsertDepartment(supabase, {
      ...dept,
      source_id: source.id,
      source_url: dept.website_url ?? DIRECTORY_URL,
      import_batch_id: batch.id,
      last_verified_at: new Date().toISOString(),
      confidence_score: 0.95,
      verification_status: 'verified',
    })
    departmentMap.set(saved.slug, saved.id)
  }

  let updated = 0
  for (const card of cards) {
    const department = await ensureCardDepartment(supabase, card, source.id, batch.id, departmentMap)
    const tagIds = inferTagIds(card, tagMap)

    const { data: staff, error } = await supabase
      .from('staff')
      .update({
        first_name: splitName(card.name).firstName,
        last_name: splitName(card.name).lastName,
        title: card.title,
        department_id: department.id,
        source_url: card.profileUrl ?? DIRECTORY_URL,
        image_url: card.imageUrl,
        import_batch_id: batch.id,
        last_verified_at: new Date().toISOString(),
        confidence_score: card.confidence,
        verification_status: 'verified',
        bio: buildBio(card, department.name),
      })
      .eq('external_key', `latech-directory:${card.email.toLowerCase()}`)
      .select('id')
      .single()

    if (error) throw new Error(`Failed to update ${card.email}: ${error.message}`)
    updated += 1

    if (staff?.id && tagIds.length > 0) {
      await supabase
        .from('staff_tags')
        .upsert(tagIds.map(tag_id => ({ staff_id: staff.id, tag_id })), {
          onConflict: 'staff_id,tag_id',
        })
    }
  }

  await upsertServices(supabase, source.id, batch.id, departmentMap)
  await supabase
    .from('departments')
    .update({ verification_status: 'archived', is_featured: false })
    .eq('slug', 'louisiana-tech-directory')

  await supabase
    .from('import_batches')
    .update({
      completed_at: new Date().toISOString(),
      status: 'completed',
      records_found: cards.length,
      records_imported: updated,
      records_flagged: 0,
    })
    .eq('id', batch.id)

  console.log(`Reassigned ${updated} staff into official directory departments.`)
  console.log(`Created or refreshed ${departmentMap.size} departments and ${SERVICES.length} student routing services.`)
}

function parseCards(html) {
  const cardPattern = /<div class="cell mix([^"]+)"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>/gi
  const cards = []

  for (const match of html.matchAll(cardPattern)) {
    const classes = match[1].trim().split(/\s+/).filter(Boolean)
    const card = match[2]
    const name = extract(card, /<a class="facultyName"[^>]*>([\s\S]*?)<\/a>/i)
    const email = extractAttribute(card, /mailto:([^"]+@LATech\.edu)/i)?.toLowerCase()
    if (!name || !email) continue

    const title = extractClass(card, 'position') || 'Louisiana Tech faculty or staff'
    const office = cleanNA(extractClass(card, 'location').replace(/^Office:\s*/i, ''))
    const phone = cleanNA(extractClass(card, 'phone').replace(/^Phone:\s*/i, ''))
    const profilePath = extractAttribute(card, /<a class="facultyName" href="([^"]+)"/i)
    const imagePath = extractAttribute(card, /<img[^>]+src="([^"]+)"/i)
    const primarySlug = chooseDepartmentSlug(classes, title)

    cards.push({
      classes,
      primarySlug,
      name,
      title,
      email,
      office,
      phone,
      profileUrl: profilePath ? new URL(profilePath, 'https://www.latech.edu').toString() : DIRECTORY_URL,
      imageUrl: imagePath ? new URL(imagePath, 'https://www.latech.edu').toString() : null,
      confidence: phone || office ? 0.96 : 0.88,
    })
  }

  return cards
}

function chooseDepartmentSlug(classes, title) {
  const meaningful = classes.filter(className => !className.startsWith('item-filter-') && !BROAD_CLASSES.has(className))

  if (/financial aid|loan|sap/i.test(title)) return 'financial-aid-loanssap'
  if (/police|parking|traffic|patrol|investigation/i.test(title)) return 'patrolinvestigations'
  if (/registrar|transcript|graduation/i.test(title)) return 'registrars-office'
  if (/housing|residential/i.test(title)) return 'residential-life'
  if (/counseling|counselor/i.test(title)) return 'student-services-and-academic-support'

  if (meaningful.length > 0) return meaningful[0]

  return classes.find(className => className.startsWith('college-of-')) ?? 'louisiana-tech-directory'
}

async function ensureCardDepartment(supabase, card, sourceId, batchId, cache) {
  if (cache.has(card.primarySlug)) {
    return { id: cache.get(card.primarySlug), name: departmentName(card.primarySlug) }
  }

  const config = DEPARTMENT_OVERRIDES[card.primarySlug] ?? {}
  const broadCollege = card.classes.find(className => className.startsWith('college-of-'))
  const name = config.name ?? departmentName(card.primarySlug)
  const saved = await upsertDepartment(supabase, {
    name,
    slug: card.primarySlug,
    short_name: config.short_name ?? shortName(name),
    description: config.description ?? `${name} faculty and staff listed in the official Louisiana Tech directory.`,
    overview: config.overview ?? `Official directory contacts associated with ${name}${broadCollege ? ` within ${departmentName(broadCollege)}` : ''}.`,
    location: config.location ?? 'Louisiana Tech University',
    phone: config.phone,
    email: config.email,
    website_url: config.website_url ?? DIRECTORY_URL,
    icon: config.icon ?? 'building-2',
    color: config.color ?? '#1A2744',
    is_featured: Boolean(config.is_featured ?? broadCollege),
    sort_order: config.sort_order ?? 50,
    source_id: sourceId,
    source_url: DIRECTORY_URL,
    import_batch_id: batchId,
    last_verified_at: new Date().toISOString(),
    confidence_score: 0.88,
    verification_status: 'verified',
  })
  cache.set(saved.slug, saved.id)
  return saved
}

async function upsertDepartment(supabase, department) {
  const { data, error } = await supabase
    .from('departments')
    .upsert(department, { onConflict: 'slug' })
    .select('id, slug, name')
    .single()

  if (error) throw new Error(error.message)
  return data
}

async function upsertServices(supabase, sourceId, batchId, departmentMap) {
  for (const [name, description, departmentSlug, tags] of SERVICES) {
    const payload = {
      name,
      description,
      department_id: departmentMap.get(departmentSlug),
      tags,
      source_id: sourceId,
      source_url: DIRECTORY_URL,
      import_batch_id: batchId,
      last_verified_at: new Date().toISOString(),
      confidence_score: 0.9,
      verification_status: 'verified',
    }
    const { data: existing, error: lookupError } = await supabase
      .from('services')
      .select('id')
      .eq('name', name)
      .maybeSingle()
    if (lookupError) throw new Error(lookupError.message)

    const { error } = existing
      ? await supabase.from('services').update(payload).eq('id', existing.id)
      : await supabase.from('services').insert(payload)
    if (error) throw new Error(error.message)
  }
}

async function upsertSource(supabase) {
  const { data, error } = await supabase
    .from('data_sources')
    .upsert(
      {
        name: 'Louisiana Tech University Directory',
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
  const { data, error } = await supabase
    .from('import_batches')
    .insert({
      source_id: sourceId,
      label: `Directory Department Enrichment ${new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })}`,
      status: 'running',
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

async function getTagMap(supabase) {
  const { data, error } = await supabase.from('tags').select('id, slug')
  if (error) throw new Error(error.message)
  return new Map(data.map(tag => [tag.slug, tag.id]))
}

function inferTagIds(card, tagMap) {
  const text = `${card.title} ${card.primarySlug} ${card.classes.join(' ')}`.toLowerCase()
  const slugs = []
  if (/advisor|advising|academic-support|student-services|degree|curriculum/.test(text)) slugs.push('academic-advising')
  if (/financial-aid|loan|sap|scholarship|fafsa/.test(text)) slugs.push('financial-aid', 'fafsa', 'scholarships')
  if (/registrar|registration|transcript|graduation/.test(text)) slugs.push('registration', 'transcripts', 'graduation')
  if (/residential|housing/.test(text)) slugs.push('housing', 'residential-life')
  if (/parking|police|patrol|traffic|investigation/.test(text)) slugs.push('parking')
  if (/helpdesk|technology|enterprise-systems|developer|software|systems|network|workday/.test(text)) slugs.push('it-support')
  if (/career|internship|student-success|business/.test(text)) slugs.push('career-services')
  if (/graduate/.test(text)) slugs.push('graduate-school')
  if (/counseling|health|wellness|psycholog/.test(text)) slugs.push('student-health')
  if (/cyber/.test(text)) slugs.push('cybersecurity')
  if (/billing|cashier|student-accounts|comptroller|accountant/.test(text)) slugs.push('tuition-billing')
  return [...new Set(slugs)].map(slug => tagMap.get(slug)).filter(Boolean)
}

function buildBio(card, departmentNameValue) {
  const office = card.office ? ` Office: ${card.office}.` : ''
  return `${card.name} is listed by Louisiana Tech as ${card.title} in ${departmentNameValue}.${office} Contact details are imported from official Louisiana Tech public sources and should be verified against the linked source before high-stakes decisions.`
}

function departmentName(slug) {
  return DEPARTMENT_OVERRIDES[slug]?.name ?? slug
    .split('-')
    .filter(Boolean)
    .map(word => ['and', 'of', 'for'].includes(word) ? word : word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function shortName(name) {
  if (name.length <= 22) return name
  return name
    .split(/\s+/)
    .filter(word => !['and', 'of', 'the', 'for'].includes(word.toLowerCase()))
    .map(word => word[0])
    .join('')
    .slice(0, 8)
}

function extractClass(html, className) {
  return extract(html, new RegExp(`<div class="${className}">([\\s\\S]*?)<\\/div>`, 'i')) ?? ''
}

function extract(html, pattern) {
  const match = html.match(pattern)
  if (!match) return null
  return decode(match[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())
}

function extractAttribute(html, pattern) {
  const match = html.match(pattern)
  return match ? decode(match[1]) : null
}

function cleanNA(value) {
  if (!value || /^n\/a$/i.test(value)) return null
  return value
}

function decode(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8217;|&#039;|&rsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;|&quot;/g, '"')
    .replace(/&#038;/g, '&')
}

function splitName(name) {
  const parts = name.split(/\s+/).filter(Boolean)
  return {
    firstName: parts.slice(0, -1).join(' '),
    lastName: parts.at(-1) ?? '',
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
    parsed[trimmed.slice(0, index).trim()] = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, '')
  }
  return parsed
}
