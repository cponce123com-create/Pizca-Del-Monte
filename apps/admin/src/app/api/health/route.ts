import { NextResponse } from 'next/server';
import { isAdminDemo } from '@/lib/demo/mode';

export function GET() {
  return NextResponse.json({
    status: 'ok',
    mode: isAdminDemo() ? 'demo' : 'database',
    databaseConfigured: Boolean(process.env.DATABASE_URL),
    adminAuthConfigured: Boolean(process.env.ADMIN_AUTH_SECRET && process.env.ADMIN_AUTH_SECRET.length >= 32),
  }, { headers: { 'Cache-Control': 'no-store' } });
}
