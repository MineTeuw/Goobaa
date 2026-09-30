import { handleUpload } from '@vercel/blob/client';
import { checkPassword } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const json = await handleUpload({
      body: req.body,
      request: req,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!checkPassword(clientPayload)) throw new Error('Wrong admin password');
        if (!pathname.startsWith('client/') || !pathname.toLowerCase().endsWith('.jar'))
          throw new Error('Only .jar files are allowed');
        return { addRandomSuffix: true, maximumSizeInBytes: 500 * 1024 * 1024 };
      },
      onUploadCompleted: async () => {},
    });
    res.status(200).json(json);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}
