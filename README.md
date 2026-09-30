# Gooba Client website (Vercel)

1. Push this folder to GitHub and import it in Vercel (no build settings needed).
2. Vercel > Storage > create a **Blob** store and connect it to the project (adds BLOB_READ_WRITE_TOKEN).
3. Vercel > Settings > Environment Variables: add `ADMIN_PASSWORD`, then **redeploy**.
4. Open `/adminpanel`. The "Setup check" box at the top shows what's still missing.

Admin panel: upload jars (progress bar), see/delete all versions (delete newest = roll back),
set a version label and an announcement banner for the site.
