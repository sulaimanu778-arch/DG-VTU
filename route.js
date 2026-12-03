import crypto from 'crypto';
import { admin } from '@/lib/server';
// Paystack dashboard > Settings > API > Webhook URL: https://YOUR-SITE/api/paystack/webhook
export async function POST(req) {
  const raw = await req.text();
  const sig = crypto.createHmac('sha512', process.env.PAYSTACK_SECRET_KEY).update(raw).digest('hex');
  if (sig !== req.headers.get('x-paystack-signature')) return new Response('invalid', { status: 401 });
  const ev = JSON.parse(raw);
  if (ev.event === 'charge.success') {
    const d = ev.data;
    await admin().rpc('credit_wallet', { p_user: d.metadata.user_id, p_amount: d.amount / 100, p_ref: d.reference });
  }
  return new Response('ok');
}
