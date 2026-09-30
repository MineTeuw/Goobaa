import { latestJar, cleanName, getConfig } from './_lib.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const [jar, cfg] = await Promise.all([latestJar(), getConfig()]);
    const announcement = cfg.announcement || '';
    if (!jar) return res.status(200).json({ available: false, announcement });
    res.status(200).json({
      available: true, name: cleanName(jar.pathname), size: jar.size,
      uploadedAt: jar.uploadedAt, version: cfg.version || '', announcement,
    });
  } catch {
    res.status(200).json({ available: false });
  }
}
