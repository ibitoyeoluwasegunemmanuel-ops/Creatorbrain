import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendSubscriptionConfirmEmail } from '@/lib/email';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// Flutterwave verification: Check if transaction was successful
export async function POST(req: NextRequest) {
  const secretHash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  const signature = req.headers.get('verif-hash');
  
  // Optional but recommended hash verification
  if (secretHash && signature !== secretHash) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const event = await req.json();

  if (event.status === 'successful' || (event.event && event.event === 'charge.completed')) {
    const data = event.data || event;
    const userId = data.meta?.user_id;
    const plan = data.meta?.plan as 'pro' | 'premium';
    
    if (!userId || !plan) return NextResponse.json({ received: true });

    const coinsMap: any = { pro: 500, premium: 9999 };
    await supabase.from('profiles').update({ plan, coins: coinsMap[plan] }).eq('id', userId);

    await supabase.from('payments').insert({
      user_id: userId,
      amount_ngn: data.amount,
      currency: data.currency || 'NGN',
      gateway: 'flutterwave',
      gateway_reference: data.tx_ref,
      gateway_payment_id: data.id?.toString(),
      plan,
      status: 'paid',
      metadata: data.meta, // Standardized metadata from initializeFlutterwavePayment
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
