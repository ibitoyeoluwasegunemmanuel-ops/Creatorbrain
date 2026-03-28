import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';
import { hasPermission, isStaff, type UserRole } from './rbac';

export async function adminGuard(
  req: NextRequest,
  requiredPermission?: string
): Promise<{ error: NextResponse } | { userId: string; role: UserRole }> {
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } }
  );

  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, status')
    .eq('id', user.id)
    .single();

  if (!profile || profile.status !== 'active') {
    return { error: NextResponse.json({ error: 'Account suspended' }, { status: 403 }) };
  }

  if (!isStaff(profile.role as UserRole)) {
    return { error: NextResponse.json({ error: 'Staff access required' }, { status: 403 }) };
  }

  if (requiredPermission && !hasPermission(profile.role as UserRole, requiredPermission)) {
    return { error: NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 }) };
  }

  return { userId: user.id, role: profile.role as UserRole };
}
