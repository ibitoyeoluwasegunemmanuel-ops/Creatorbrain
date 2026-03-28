import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import bcrypt from 'bcryptjs';
import { adminGuard } from '@/lib/admin-guard';
import { sendStaffWelcomeEmail } from '@/lib/email';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // service role — server only
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(req: NextRequest) {
  const guard = await adminGuard(req);
  if ('error' in guard) return guard.error;
  
  // Only super_admin can create staff
  if (guard.role !== 'super_admin') {
    return NextResponse.json({ error: 'Super admin only' }, { status: 403 });
  }

  try {
    const { name, email, role, tempPassword, department } = await req.json();
    if (!name || !email || !role || !tempPassword) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create auth user via service role
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password: tempPassword,
      user_metadata: { full_name: name },
      email_confirm: true,
    });
    if (authError) throw authError;

    // Update profile with staff role
    await supabaseAdmin.from('profiles').update({
      full_name: name,
      role,
      department,
      temp_password_set: true,
      status: 'active',
    }).eq('id', authData.user!.id);

    // Store invitation record (hashed password for reference)
    const passwordHash = await bcrypt.hash(tempPassword, 10);
    await supabaseAdmin.from('staff_invitations').insert({
      email, role, department,
      temp_password_hash: passwordHash,
      invited_by: guard.userId,
    });

    // Send welcome email via Resend
    await sendStaffWelcomeEmail(email, name, role, tempPassword);

    // Log activity
    await supabaseAdmin.from('activity_log').insert({
      user_id: guard.userId,
      action: 'staff_created',
      details: { target_email: email, role, department },
    });

    return NextResponse.json({ success: true, message: 'Staff created and email sent' });
  } catch (err: any) {
    console.error('Create staff error:', err);
    return NextResponse.json(
      { error: err.message || 'Service temporarily unavailable. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const guard = await adminGuard(req, 'staff.read');
  if ('error' in guard) return guard.error;

  const { data, error } = await supabaseAdmin
    .from('profiles')
    .select('id, full_name, email, role, department, status, created_at')
    .in('role', ['super_admin', 'admin', 'editor', 'support'])
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ staff: data });
}
