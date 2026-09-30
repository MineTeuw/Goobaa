import { del, put } from '@vercel/blob';
import { checkPassword, allJars, cleanName, getConfig } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const b = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body) || {};
  if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD is not set in Vercel' });
  if (!checkPassword(b.password)) return res.status(401).json({ error: 'Wrong admin password' });
  try {
    if (b.action === 'login') return res.json({ ok: true });
    if (b.action === 'list') {
      const jars = (await allJars()).map((j) => ({ url: j.url, name: cleanName(j.pathname), size: j.size, uploadedAt: j.uploadedAt }));
      return res.json({ jars, config: await getConfig() });
    }
    if (b.action === 'delete') {
      const jar = (await allJars()).find((j) => j.url === b.url);
      if (!jar) return res.status(404).json({ error: 'File not found' });
      await del(jar.url);
      return res.json({ ok: true });
    }
    if (b.action === 'saveConfig') {
      const cfg = { version: String(b.version || '').slice(0, 40), announcement: String(b.announcement || '').slice(0, 300) };
      await put('config/site.json', JSON.stringify(cfg), {
        access: 'public', addRandomSuffix: false, allowOverwrite: true,
        contentType: 'application/json', cacheControlMaxAge: 60,
      });
      return res.json({ ok: true });
    }
    res.status(400).json({ error: 'Unknown action' });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}
