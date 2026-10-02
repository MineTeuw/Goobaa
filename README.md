# Gooba Client website

Public marketing/download site for the Gooba Client, plus a private admin panel for
release metadata. The client JAR is a static deployment asset — there is no database,
no object storage and no browser upload. Everything the site knows about a build lives
in `data/settings.json`, and the JAR itself lives in `public/downloads/`.

- Framework: Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4
- Deploy target: Vercel (or any Node host that can run `next start`)

## Quick start

```bash
npm install
copy .env.example .env      # PowerShell: Copy-Item .env.example .env
npm run dev                # http://localhost:3000
```

Fill in `.env` before using the admin panel:

| Variable              | Purpose                                                        |
| --------------------- | -------------------------------------------------------------- |
| `ADMIN_PASSWORD`      | The only admin credential (min 12 characters)                  |
| `NEXT_PUBLIC_SITE_URL` | Absolute origin used for metadata, sitemap and OG tags           |

The admin panel is password-only — there is no username and no separate session secret.
`NEXT_PUBLIC_*` values are inlined at build time, so set it on the build host (Vercel
project settings) rather than only at runtime. `ADMIN_PASSWORD` is read on the server at
request time and must never be exposed to the client. The session cookie is signed with an
HMAC key derived from it, so changing the password signs out every active session.

Auth fails closed: with a missing or weak password the login page explains exactly what
is wrong and no session can be created. Credentials are never stored in the repository.

## Commands

```bash
npm run dev          # dev server (regenerates the JAR manifest first)
npm run build        # production build (regenerates the JAR manifest first)
npm run start        # serve the production build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
npm run verify       # lint + typecheck + build
npm run jar:manifest # rebuild data/jar-manifest.json only
```

## How the download works

`/api/download` is the only public download URL. It resolves the published release,
counts the hit, then delivers the file in whichever way the current backend allows:

| Backend                | Delivery                                        |
| ---------------------- | ----------------------------------------------- |
| Supabase configured    | 302 to a 120 s signed URL served by Supabase CDN |
| Writable host, no Supabase | streams the JAR straight off disk             |
| Read-only host, no Supabase | 302 to the bundled `/downloads/<file>` asset |

Counting skips requests with `sec-purpose: prefetch`, so the number tracks real visits.

`public/downloads/Gooba-Client.jar` ships with every build as a fallback, and
`scripts/generate-jar-manifest.mjs` writes `data/jar-manifest.json` (name, size, sha256,
mtime) before each dev server and build so file details work on read-only hosts.

If no JAR is present the panel disables the public download button and says so, rather
than serving a 404 to visitors.

## Supabase setup (uploads + durable counter)

Optional, but required for uploads and a counter that survives redeploys.

1. Create a Supabase project.
2. Open **SQL Editor → New query**, paste `supabase/schema.sql` and run it. It creates:
   - a private `jars` bucket (128 MB file limit, `public = false`)
   - `download_log` — one row per download, so the total is a real row count
   - `release_log` — the release list, so the admin panel works on read-only hosts
   - row level security with no public policies, so the anon key can read nothing
3. In **Project Settings → API** copy the Project URL and the `service_role` key.
4. Add them to your environment (Vercel → Settings → Environment Variables):

   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service_role key>
   SUPABASE_JARS_BUCKET=jars
   ```

5. Redeploy. `/adminpanel/files` will show **Supabase** as the backend and accept uploads.

The service-role key is server-only. Never prefix it with `NEXT_PUBLIC_`, never commit
`.env.local`, and never send it to the browser. Rotate it from the Supabase dashboard if
it leaks.

Everything degrades gracefully: no credentials means local disk and the JSON store, so
local development needs no Supabase project at all.

## Admin panel

`/adminpanel` is a real authenticated dashboard:

- **Overview** — published version, file, size, download total, storage mode
- **Release** — add/edit/publish/unpublish/delete releases; one release is published at a
  time, and the public download always serves the published one
- **Files** — upload a build, see every stored version, publish or delete one, storage
  backend status and the paths that matter
- **Downloads** — durable total, last 7 days, per-version breakdown, recent log and a
  guarded counter reset
- **Settings** — client name, tagline, versions, platforms, download copy, announcement
  bar, Discord and social links

Publishing or deleting a release always asks for confirmation first. Uploading the same
file name replaces that build, which keeps version history tidy, and the live JAR cannot
be deleted until another release is published in its place.

### Local vs. Vercel

| Host                    | Writes                              | Counter                    |
| ----------------------- | ----------------------------------- | -------------------------- |
| Supabase configured     | JARs, releases, downloads           | durable, survives redeploys |
| `next dev` / `next start` | `data/settings.json` + local JARs  | persists in the JSON file  |
| Vercel serverless, no Supabase | read-only filesystem        | in memory, resets on redeploy |

On Vercel without Supabase the files page disables uploads and says exactly which
environment variables are missing, and the downloads page flags the counter as
non-persistent instead of pretending to save.

## Updating or removing the JAR

With Supabase: upload on `/adminpanel/files`, tick **Publish immediately**, done. Without
it, put the new file in `public/downloads/` (the build regenerates the manifest), then
point the release at it on `/adminpanel/release` and deploy. Never delete the published
file without publishing a replacement first.

## Project layout

```
app/
  page.tsx                public home page
  terms/ privacy/         legal pages
  api/download/route.ts   download endpoint
  adminpanel/
    login/                login page
    (app)/                protected dashboard (overview, release, files, downloads, settings)
    actions.ts            server actions: auth, settings, release CRUD, JAR upload
components/
  site/                   public sections (showcase, install guide, hero, ...)
  admin/                  dashboard UI (settings form, release editor, upload form)
  ui/                     logo, copy button, reveal, accordion, section heading
  icons.tsx               inline icon set
lib/
  store.ts                JSON store + Supabase release overlay, download counter
  storage.ts              Supabase/Storage REST client: JARs, counter, releases
  jar.ts                  local JAR discovery (filesystem or build manifest)
  content.ts              showcase items, launcher install guides, FAQ copy
  auth.ts session.ts      HMAC sessions, timing-safe login, rate limiting
  validate.ts defaults.ts types.ts format.ts site.ts
supabase/
  schema.sql              run once: private bucket, download_log, release_log, RLS
data/
  settings.json           release + site settings (local fallback store)
  jar-manifest.json       generated, do not edit by hand
public/
  assets/                 logo and screenshots
  downloads/              fallback client JAR
scripts/
  generate-jar-manifest.mjs
```

## Security notes

- Sessions are HMAC-SHA256 signed (key derived from `ADMIN_PASSWORD`), `httpOnly`,
  `sameSite=lax`, `secure` in production, 12 hour expiry, with a per-IP attempt limit.
- All admin server actions re-verify the session before touching data.
- All user input is length-limited and sanitised in `lib/validate.ts`; only `https://`
  (or site-relative) URLs survive.
- The admin route is `noindex, nofollow` and the JAR download is forced to attachment.
- The Supabase bucket is private. Visitors receive a 120 s signed URL, so a JAR URL
  cannot be shared or hotlinked permanently.
- Uploads are re-validated server-side: `.jar` only, non-empty, 128 MB cap, and the file
  name is normalised to a flat safe key so a crafted name cannot escape the bucket.
- The service-role key stays in server environment variables. Only `ADMIN_PASSWORD`,
  `SUPABASE_URL` and `SUPABASE_JARS_BUCKET` are ever visible to the browser, and the
  service key is never prefixed `NEXT_PUBLIC_`.
- Publishing is single-release enforced in both the local store and `release_log`.
