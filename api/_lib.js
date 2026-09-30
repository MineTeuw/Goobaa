import { list } from '@vercel/blob';
import { timingSafeEqual } from 'node:crypto';

export function checkPassword(input) {
  const real = process.env.ADMIN_PASSWORD || '';
  if (!real || typeof input !== 'string') return false;
  const a = Buffer.from(input), b = Buffer.from(real);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function latestJar() {
  const { blobs } = await list({ prefix: 'client/' });
  const jars = blobs.filter((b) => b.pathname.toLowerCase().endsWith('.jar'));
  jars.sort((x, y) => new Date(y.uploadedAt) - new Date(x.uploadedAt));
  return jars[0] || null;
}
