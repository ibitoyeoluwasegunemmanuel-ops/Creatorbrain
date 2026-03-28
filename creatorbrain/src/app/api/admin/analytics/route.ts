import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { adminGuard } from '@/lib/admin-guard';

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: NextRequest) {
  const guard = await adminGuard(req, 'analytics.read');
  if ('error' in guard) return guard.error;

  const today = new Date().toISOString().split('T')[0];

  const [
    usersResult, 
    contentResult, 
    paymentsResult, 
    dauResult,
    proResult,
    premiumResult,
    activityResult
  ] = await Promise.all([
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('content').select('id', { count: 'exact', head: true }),
    supabaseAdmin.from('payments').select('amount_usd').eq('status', 'paid').gte('created_at', `${today}T00:00:00`),
    supabaseAdmin.from('activity_log').select('user_id').gte('created_at', `${today}T00:00:00`),
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).eq('plan', 'pro'),
    supabaseAdmin.from('profiles').select('id', { count: 'exact', head: true }).eq('plan', 'premium'),
    supabaseAdmin.from('activity_log').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(10),
  ]);

  const totalRevToday = (paymentsResult.data || []).reduce((s, p) => s + (Number(p.amount_usd) || 0), 0);
  const dau = new Set((dauResult.data || []).map(a => a.user_id)).size;
  const totalUsers = usersResult.count || 0;
  const proUsers = proResult.count || 0;
  const premiumUsers = premiumResult.count || 0;
  const freeUsers = totalUsers - proUsers - premiumUsers;

  return NextResponse.json({
    totalUsers,
    totalContent: contentResult.count || 0,
    revenueToday: totalRevToday,
    dau,
    distribution: { free: freeUsers, pro: proUsers, premium: premiumUsers },
    feed: activityResult.data || []
  });
}
