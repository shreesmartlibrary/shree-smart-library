import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

export async function GET() {
  if (!supabase) {
    return NextResponse.json({ ok: false, message: 'Supabase env vars missing' }, { status: 400 });
  }

  const { data: stateRow } = await supabase
    .from('app_state')
    .select('payload')
    .eq('id', 'shree_smart_library')
    .maybeSingle();

  const students = stateRow?.payload?.students || [];
  const zones = stateRow?.payload?.zones || [];

  // Ready for Meta WhatsApp Cloud API & Google Business Profile API calls
  return NextResponse.json({
    ok: true,
    timestamp: new Date().toISOString(),
    activeStudents: students.length,
    configuredZones: zones.length,
    status: 'Daily automation check complete',
  });
}
