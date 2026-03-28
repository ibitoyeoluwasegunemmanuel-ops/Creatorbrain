import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { getPaymentMetadata } from '@/lib/payments';

export async function POST(req: NextRequest) {
  const { plan } = await req.json();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // NGN prices in kobo (smallest unit)
  const PRICES_NGN: any = { pro: 2500000, premium: 7500000 }; // ₦25k, ₦75k

  // 🛡 Standardized Metadata
  const metadata = getPaymentMetadata(user.id, plan);

  const paystackRes = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: user.email,
      amount: PRICES_NGN[plan as 'pro' | 'premium'],
      currency: 'NGN',
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=true`,
      metadata: metadata, // metadata including app name, userId, plan
    }),
  });

  const data = await paystackRes.json();
  if (!data.status) return NextResponse.json({ error: data.message }, { status: 400 });

  return NextResponse.json({ url: data.data.authorization_url });
}
