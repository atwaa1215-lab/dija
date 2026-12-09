export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const secret = req.headers['secret'];
  if (process.env.EASYORDERS_WEBHOOK_SECRET && secret !== process.env.EASYORDERS_WEBHOOK_SECRET) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  console.log('=== NEW EASYORDERS WEBHOOK ===');
  console.log(JSON.stringify(req.body, null, 2));

  return res.status(200).json({ received: true });
}
