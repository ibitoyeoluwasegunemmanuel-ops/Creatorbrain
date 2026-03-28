import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { adminGuard } from '@/lib/admin-guard';

export const dynamic = 'force-dynamic';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function GET(req: NextRequest) {
  const guard = await adminGuard(req, 'users.read');
  if ('error' in guard) return guard.error;

  const { searchParams } = new URL(req.url);
  const search = searchParams.get('search') || '';
  const plan = searchParams.get('plan') || '';
  const status = searchParams.get('status') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const limit = 20;

  let query = supabaseAdmin
    .from('profiles')
    .select('*, subscriptions(plan, status)', { count: 'exact' })
    .eq('role', 'user')
    .order('created_at', { ascending: false })
    .range((page - 1) * limit, page * limit - 1);

  if (search) query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  if (plan) query = query.eq('plan', plan);
  if (status) query = query.eq('status', status);

  const { data, count, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ users: data, total: count, page, limit });
}
