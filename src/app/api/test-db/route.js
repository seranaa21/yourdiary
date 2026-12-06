import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const result = await query('SELECT id, nama, email, max_budget FROM users LIMIT 1;');
    return NextResponse.json({
      status: 'TERHUBUNG',
      timestamp: new Date().toISOString(),
      data: result.rows,
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'GAGAL', error: error.message },
      { status: 500 }
    );
  }
}
