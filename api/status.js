export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    blob: !!process.env.BLOB_READ_WRITE_TOKEN,
    password: !!process.env.ADMIN_PASSWORD,
  });
}
