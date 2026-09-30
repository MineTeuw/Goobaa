# Gooba Client website (Vercel)

1. Push this folder to GitHub and import it in Vercel (no build settings needed).
2. Vercel > Storage > create a **Blob** store and connect it to the project (adds BLOB_READ_WRITE_TOKEN).
3. Vercel > Settings > Environment Variables: add `ADMIN_PASSWORD` (your own password), then redeploy.
4. Go to `/adminpanel`, enter the password, upload a .jar. The Download buttons (`/api/download`) serve the newest jar.
