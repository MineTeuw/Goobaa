import { list } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';

export function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof input !== 'string') return false;
  const a = Buffer.from(input), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function allJars() {
  const { blobs } = await list({ prefix: 'client/' });
  const jars = blobs.filter((b) => b.pathname.toLowerCase().endsWith('.jar'));
  jars.sort((x, y) => new Date(y.uploadedAt) - new Date(x.uploadedAt));
  return jars;
}

export async function latestJar() {
  return (await allJars())[0] || null;
}

export const cleanName = (p) => p.replace('client/', '').replace(/-[A-Za-z0-9]{20,}(?=\.jar$)/, '');

export async function getConfig() {
  try {
    const { blobs } = await list({ prefix: 'config/site.json' });
    if (!blobs[0]) return {};
    const r = await fetch(blobs[0].url + '?t=' + Date.now());
    return await r.json();
  } catch { return {}; }
}
