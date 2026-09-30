import { latestJar } from './_lib.js';

export default async function handler(req, res) {
  try {
    const jar = await latestJar();
    if (!jar) return res.status(404).send('No download has been uploaded yet.');
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, jar.downloadUrl || jar.url + '?download=1');
  } catch {
    res.status(500).send('Download unavailable.');
  }
}
