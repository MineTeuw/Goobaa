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
| `ADMIN_USERNAME`      | Admin login name                                                |
| `ADMIN_PASSWORD`      | Admin password (min 8 characters)                               |
| `SESSION_SECRET`      | HMAC secret for the session cookie (min 32 characters)          |
| `NEXT_PUBLIC_SITE_URL` | Absolute origin used for metadata, sitemap and OG tags           |

`NEXT_PUBLIC_*` values are inlined at build time, so set it on the build host (Vercel
project settings) rather than only at runtime. `ADMIN_*` and `SESSION_SECRET` are read
on the server at request time and must never be exposed to the client.

Generate a session secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Auth fails closed: with a missing or weak variable the login page explains exactly what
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

1. `public/downloads/Gooba-Client.jar` ships with the deployment.
2. `scripts/generate-jar-manifest.mjs` runs before every dev server and build, and writes
   `data/jar-manifest.json` (name, size, sha256, mtime) so file details are available on
   read-only hosts.
3. `/api/download` resolves the published release from `data/settings.json`, matches it
   against the JAR, counts the hit, and then either streams the file (writable host) or
   redirects to the static `/downloads/<file>` URL (serverless).
4. `next.config.ts` and `vercel.json` set `Content-Disposition: attachment` on
   `/downloads/*` so the JAR never renders in the browser.

If no JAR is present the panel disables the public download button and says so, rather
than serving a 404 to visitors.

## Admin panel

`/adminpanel` is a real authenticated dashboard:

- **Overview** — published version, file, size, download total, storage mode
- **Release** — add/edit/publish/unpublish/delete releases; one release is published at a
  time, and the public download always serves the published one
- **Files** — what is actually in `public/downloads/`, plus the exact steps to update or
  remove the JAR
- **Downloads** — total, last 7 days and the recent log
- **Settings** — client name, tagline, versions, platforms, download copy, announcement
  bar, Discord and social links

Publishing or deleting a release always asks for confirmation first.

### Local vs. Vercel

The store is a JSON file, so behaviour depends on the host:

| Host                    | Writes                | Notes                                                        |
| ----------------------- | --------------------- | ------------------------------------------------------------ |
| `next dev` / `next start` | `data/settings.json` | Changes are immediate and persist between restarts            |
| Vercel serverless       | read-only filesystem  | The panel works read-only; edit `data/settings.json` and redeploy |

On Vercel the settings page states this instead of pretending to save, and the download
counter falls back to an in-memory value (flagged as non-persistent in the panel). Adding
a durable counter or runtime uploads would require an external service, which this
project intentionally avoids.

## Updating or removing the JAR

1. Put the new file in `public/downloads/` (the build regenerates the manifest).
2. Remove the old file, or leave it and point the release at the new name.
3. On `/adminpanel/release`, set the file name, bump the version and publish it.
4. Deploy. Never delete the published file without publishing a replacement first.

## Project layout

```
app/
  page.tsx                public home page
  terms/ privacy/         legal pages
  api/download/route.ts   download endpoint
  adminpanel/
    login/                login page
    (app)/                protected dashboard (overview, release, files, downloads, settings)
    actions.ts            server actions: auth, settings, release CRUD
components/
  site/                   public sections
  admin/                  dashboard UI
  ui/                     logo, copy button, reveal, accordion, section heading
  icons.tsx               inline icon set
lib/
  store.ts                JSON store: read, normalise, write, download counter
  jar.ts                  JAR discovery (filesystem or build manifest)
  auth.ts session.ts      HMAC sessions, timing-safe login, rate limiting
  validate.ts defaults.ts types.ts format.ts site.ts
data/
  settings.json           release + site settings (the admin panel writes here)
  jar-manifest.json       generated, do not edit by hand
public/
  assets/                 logo and screenshots
  downloads/              the client JAR
scripts/
  generate-jar-manifest.mjs
```

## Security notes

- Sessions are HMAC-SHA256 signed, `httpOnly`, `sameSite=lax`, `secure` in production,
  12 hour expiry, with a per-IP+username attempt limit.
- All admin server actions re-verify the session before touching data.
- All user input is length-limited and sanitised in `lib/validate.ts`; only `https://`
  (or site-relative) URLs survive.
- The admin route is `noindex, nofollow` and the JAR download is forced to attachment.
