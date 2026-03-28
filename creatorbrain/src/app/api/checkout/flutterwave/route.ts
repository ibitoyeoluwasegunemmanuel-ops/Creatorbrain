import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { initializeFlutterwavePayment } from '@/lib/payments';

export async function POST(req: NextRequest) {
  const { plan } = await req.json();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } }
  );

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // NGN prices
  const PRICES_NGN: any = { pro: 25000, premium: 75000 }; 

  try {
    const url = await initializeFlutterwavePayment(user.email!, PRICES_NGN[plan as 'pro' | 'premium'], user.id, plan);
    return NextResponse.json({ url });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
