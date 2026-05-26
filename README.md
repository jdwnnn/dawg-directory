# DawgDirectory

DawgDirectory is a student-first directory and routing platform for Louisiana Tech University. It is built as a real-data product: staff and department records are expected to come from Supabase and official public source pages, not local mock records.

## Stack

- React, TypeScript, Vite
- Tailwind CSS
- Framer Motion
- Supabase Auth, PostgreSQL, Row Level Security
- Public-source ingestion scripts

## Environment

Create `C:\Users\jerem\Downloads\dawg-directory\.env`:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
VITE_ENABLE_DEMO_DATA=false
```

The anon key is allowed in the browser. The service role key is private and is used only by local ingestion/admin scripts.

## Supabase Setup

1. In Supabase, keep Data API enabled.
2. Keep "automatically expose new tables" disabled.
3. Keep automatic RLS enabled.
4. Run `database/schema.sql` in the Supabase SQL editor.
5. Run `database/seed.sql` in the Supabase SQL editor.

The schema includes:

- `data_sources`
- `import_batches`
- `departments`
- `staff`
- `tags`
- `staff_tags`
- `services`
- `admin_roles`
- `search_logs`

Every public record can carry:

- `source_url`
- `source_id`
- `last_verified_at`
- `confidence_score`
- `verification_status`
- `import_batch_id`

The UI displays a human-friendly verification panel and never shows raw UUIDs to normal users.

## Ingestion

Dry-run parser validation:

```bash
npm run ingest:latech:dry
```

Import a small sample into Supabase:

```bash
npm run ingest:latech:sample
```

Import the full official public Louisiana Tech directory:

```bash
npm run ingest:latech
```

The importer:

- fetches `https://www.latech.edu/directory/index.php`
- parses public names, titles, offices, phones, and emails
- deduplicates by email using `external_key`
- creates an import batch
- upserts records into Supabase with source attribution
- flags lower-confidence records as `needs_review`
- never invents missing contact details

## Development

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

## Deployment

Vercel or Cloudflare Pages can deploy the Vite app. Set these environment variables in the deployment provider:

```env
VITE_SUPABASE_URL=your_project_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_ENABLE_DEMO_DATA=false
```

Do not add `SUPABASE_SERVICE_ROLE_KEY` to frontend hosting unless it is used only in a server-side function environment.
