import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const fwd = req.headers.get('x-forwarded-for') || '';
  const realIp = req.headers.get('x-real-ip') || '';
  const cfIp = req.headers.get('cf-connecting-ip') || '';
  const ip = (cfIp || fwd.split(',')[0] || realIp || '').trim();
  return NextResponse.json({ ip: ip || 'unknown' });
}
