import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { adminGuard } from '@/lib/admin-guard';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: NextRequest) {
  const guard = await adminGuard(req, 'content.read');
  if ('error' in guard) return guard.error;

  const { data, error } = await supabaseAdmin
    .from('content')
    .select('*, profiles(full_name, email)')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ content: data });
}

export async function DELETE(req: NextRequest) {
  const guard = await adminGuard(req, 'content.delete');
  if ('error' in guard) return guard.error;

  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

  const { error } = await supabaseAdmin.from('content').delete().eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
