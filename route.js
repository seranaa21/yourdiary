import { NextResponse } from 'next/server';
import { query } from '@/lib/db';

export async function GET() {
  try {
    const categoryRes = await query(`
      SELECT 
        COALESCE(kategori, 'Diri Sendiri') AS kategori,
        ROUND(AVG(stress_level)::numeric, 1) AS avg_stress,
        COUNT(*)::int AS total_logs
      FROM mood_logs
      GROUP BY kategori
      ORDER BY avg_stress DESC;
    `);

    const trendRes = await query(`
      SELECT id, kategori, primary_emotion, stress_level, trigger_note, ai_reframe, logged_at
      FROM mood_logs
      ORDER BY logged_at DESC, id DESC
      LIMIT 7;
    `);

    const planRes = await query(`
      SELECT id, hari, tugas, kategori_energi, selesai
      FROM action_plans
      ORDER BY id ASC;
    `);

    const recentLogs = trendRes.rows;
    let earlyWarning = null;
    if (recentLogs.length >= 2) {
      const latest = recentLogs[0];
      const prev = recentLogs[1];
      if (latest.stress_level >= 7 && latest.stress_level >= prev.stress_level) {
        earlyWarning = {
          active: true,
          kategori: latest.kategori,
          message: `Deteksi Tren: Skor stres meningkat (${prev.stress_level}/10 -> ${latest.stress_level}/10) pada kategori ${latest.kategori}. Sistem mengaktifkan rekomendasi micro-habit ringan.`,
        };
      }
    }

    return NextResponse.json({
      status: 'OK',
      categoryCorrelation: categoryRes.rows,
      recentLogs: recentLogs.reverse(),
      actionPlans: planRes.rows,
      earlyWarning,
    });
  } catch (error) {
    return NextResponse.json(
      { status: 'ERROR', error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const { id, selesai } = await request.json();
    await query('UPDATE action_plans SET selesai = $1 WHERE id = $2;', [selesai, id]);
    return NextResponse.json({ status: 'UPDATED' });
  } catch (error) {
    return NextResponse.json({ status: 'ERROR', error: error.message }, { status: 500 });
  }
}
