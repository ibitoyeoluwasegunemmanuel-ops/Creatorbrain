import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { adminGuard } from '@/lib/admin-guard';
import { sendAccountSuspendedEmail } from '@/lib/email';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await adminGuard(req, 'users.edit');
  if ('error' in guard) return guard.error;

  try {
    const body = await req.json();
    const { action, ...data } = body;

    // 1. Adjust Coins
    if (action === 'adjust_coins') {
      const { amount, reason, type } = data; // type: 'add' | 'remove' | 'set'
      const { data: profile } = await supabaseAdmin
        .from('profiles').select('coins').eq('id', params.id).single();

      let newBalance: number;
      if (type === 'set') newBalance = Math.max(0, amount);
      else if (type === 'add') newBalance = (profile?.coins || 0) + amount;
      else newBalance = Math.max(0, (profile?.coins || 0) - amount);

      await supabaseAdmin.from('profiles').update({ coins: newBalance }).eq('id', params.id);
      await supabaseAdmin.from('coin_transactions').insert({
        user_id: params.id,
        amount: type === 'remove' ? -amount : amount,
        balance_after: newBalance,
        action: 'admin_adjust',
        reason,
        performed_by: guard.userId,
      });

      await supabaseAdmin.from('activity_log').insert({
        user_id: guard.userId,
        action: 'coins_adjusted',
        details: { target: params.id, amount, type, reason },
      });
      return NextResponse.json({ success: true, newBalance });
    }

    // 2. Suspend / Ban
    if (action === 'suspend' || action === 'ban') {
      const newStatus = action === 'suspend' ? 'suspended' : 'banned';
      await supabaseAdmin.from('profiles').update({ status: newStatus }).eq('id', params.id);

      // Get user email and send notification
      const { data: user } = await supabaseAdmin
        .from('profiles').select('email, full_name').eq('id', params.id).single();
      if (user) {
        await sendAccountSuspendedEmail(user.email, user.full_name || 'User', data.reason);
      }

      await supabaseAdmin.from('activity_log').insert({
        user_id: guard.userId,
        action,
        details: { target: params.id, reason: data.reason },
      });
      return NextResponse.json({ success: true });
    }

    // 3. Unsuspend
    if (action === 'unsuspend') {
      await supabaseAdmin.from('profiles').update({ status: 'active' }).eq('id', params.id);
      return NextResponse.json({ success: true });
    }

    // 4. Change Plan
    if (action === 'change_plan') {
      await supabaseAdmin.from('profiles').update({ plan: data.plan }).eq('id', params.id);
      return NextResponse.json({ success: true });
    }

    // 5. General profile update
    const allowed = ['full_name', 'admin_note', 'status', 'plan'];
    const update = Object.fromEntries(
      Object.entries(data).filter(([k]) => allowed.includes(k))
    );
    await supabaseAdmin.from('profiles').update(update).eq('id', params.id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('User action error:', err);
    return NextResponse.json(
      { error: 'Service temporarily unavailable. Please try again.' },
      { status: 500 }
    );
  }
}
