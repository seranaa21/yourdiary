import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const userRes = await query('SELECT nama, email, max_budget FROM users LIMIT 1;');
    const summaryRes = await query(`
      SELECT 
        COUNT(*)::int AS total_checkin,
        ROUND(AVG(stress_level)::numeric, 1) AS avg_stress,
        MAX(stress_level)::int AS peak_stress
      FROM mood_logs;
    `);
    const topCategoryRes = await query(`
      SELECT kategori, ROUND(AVG(stress_level)::numeric, 1) AS avg_stress, COUNT(*)::int AS jumlah
      FROM mood_logs
      GROUP BY kategori
      ORDER BY avg_stress DESC, jumlah DESC
      LIMIT 3;
    `);
    const logsRes = await query(`
      SELECT kategori, primary_emotion, stress_level, trigger_note, ai_reframe, logged_at
      FROM mood_logs
      ORDER BY logged_at DESC, id DESC
      LIMIT 5;
    `);
    const plansRes = await query(`
      SELECT hari, tugas, selesai
      FROM action_plans
      ORDER BY id ASC;
    `);

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      disclaimer:
        'Laporan ini merupakan ringkasan refleksi mandiri berbasis data sesi pengguna dan BUKAN merupakan diagnosis klinis/medis.',
      user: userRes.rows[0] || { nama: 'Pengguna', max_budget: 150000 },
      metrics: summaryRes.rows[0],
      topTriggers: topCategoryRes.rows,
      recentObservations: logsRes.rows,
      actionPlans: plansRes.rows,
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { consent, klinik, ringkasan } = await request.json();
    if (!consent) {
      return NextResponse.json(
        { error: 'Persetujuan eksplisit (Informed Consent) wajib dicentang.' },
        { status: 400 }
      );
    }

    await query(
      `INSERT INTO referrals (session_id, user_consent, rekomendasi_klinik, ringkasan_laporan)
       VALUES (1, $1, $2, $3);`,
      [true, klinik || 'Layanan Konseling Kampus / Puskesmas', ringkasan || 'Ringkasan Pra-Konsultasi']
    );

    return NextResponse.json({ status: 'SAVED' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
