import { latestJar } from './_lib.js';

export default async function handler(req, res) {
  try {
    const jar = await latestJar();
    res.setHeader('Cache-Control', 'no-store');
    if (!jar) return res.status(200).json({ available: false });
    res.status(200).json({
      available: true,
      name: jar.pathname.replace('client/', '').replace(/-[A-Za-z0-9]{20,}(?=\.jar$)/, ''),
      size: jar.size,
      uploadedAt: jar.uploadedAt,
    });
  } catch {
    res.status(200).json({ available: false });
  }
}
