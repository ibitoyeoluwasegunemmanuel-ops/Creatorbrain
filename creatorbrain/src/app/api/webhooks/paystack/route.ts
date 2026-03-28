import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { sendSubscriptionConfirmEmail } from '@/lib/email';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const hash = crypto
    .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest('hex');

  if (hash !== req.headers.get('x-paystack-signature')) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const event = JSON.parse(body);

  if (event.event === 'charge.success') {
    const { data } = event;
    const userId = data.metadata?.user_id;
    const plan = data.metadata?.plan as 'pro' | 'premium';
    if (!userId || !plan) return NextResponse.json({ received: true });

    const coinsMap: any = { pro: 500, premium: 9999 };
    await supabase.from('profiles').update({ plan, coins: coinsMap[plan] }).eq('id', userId);
    
    await supabase.from('payments').insert({
      user_id: userId,
      amount_ngn: data.amount / 100,
      currency: 'NGN',
      gateway: 'paystack',
      gateway_reference: data.reference,
      plan,
      status: 'paid',
      metadata: data.metadata, // app name, userId, plan
    });

    const { data: user } = await supabase
      .from('profiles').select('email, full_name').eq('id', userId).single();
    if (user) {
      const planPricesNGN: any = { pro: '₦25,000/month', premium: '₦75,000/month' };
      await sendSubscriptionConfirmEmail(
        user.email, user.full_name || 'Creator',
        plan.charAt(0).toUpperCase() + plan.slice(1),
        planPricesNGN[plan]
      );
    }
  }

  return NextResponse.json({ received: true });
}
