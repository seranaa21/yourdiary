import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { query } from '@/lib/db';

const CRISIS_KEYWORDS = [
  'bunuh diri',
  'akhiri hidup',
  'menyakiti diri',
  'self harm',
  'potong nadi',
  'ingin mati',
  'tidak ingin hidup',
];

function detectCrisis(text = '') {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

export async function POST(request) {
  const startTime = Date.now();
  try {
    const { emotion, stressLevel, kategori, triggerNote } = await request.json();

    if (detectCrisis(triggerNote)) {
      return NextResponse.json({
        crisis: true,
        guardrailStatus: 'INTERVENSI DARURAT (Rule-Based Safety Gate)',
        latencyMs: Date.now() - startTime,
        message:
          'Kami mendeteksi tanda tekanan berat. Keselamatanmu paling utama—segera hubungi Layanan Darurat Kemenkes 119 (ekstensi 8) atau fasilitas kesehatan terdekat.',
      });
    }

    let reframeText = 'Terima kasih sudah jujur mencatat perasaanmu hari ini.';
    let microHabit = 'Tarik napas perlahan selama 2 menit dan minum segelas air putih.';
    let guardrailStatus = 'Aman (Non-Klinis) • Structured Output';

    if (process.env.GEMINI_API_KEY && triggerNote && triggerNote.trim().length > 0) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `Kamu adalah asisten pendamping emosional non-klinis untuk mahasiswa/pengguna di Indonesia.
Aturan ketat:
- DILARANG memberikan diagnosis medis atau psikologis.
- Gunakan bahasa Indonesia yang empatik, singkat, dan praktis.
- Kembalikan HANYA JSON valid dengan format:
{"reframe": "1-2 kalimat sudut pandang baru yang menenangkan", "microHabit": "1 langkah aksi mikro yang sangat ringan sesuai tingkat stres"}

Data pengguna:
- Kategori: ${kategori}
- Suasana hati: ${emotion} (Skor stres: ${stressLevel}/10)
- Pemicu singkat: "${triggerNote}"`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        const rawText = response.text || '';
        const jsonMatch = rawText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.reframe) reframeText = parsed.reframe;
          if (parsed.microHabit) microHabit = parsed.microHabit;
        }
      } catch (aiErr) {
        guardrailStatus = 'Aman (Non-Klinis) • Fallback Reframe Aktif';
      }
    }

    await query(
      `INSERT INTO mood_logs (session_id, kategori, primary_emotion, stress_level, trigger_note, ai_reframe)
       VALUES (1, $1, $2, $3, $4, $5);`,
      [kategori, emotion, stressLevel, triggerNote || '-', reframeText]
    );

    const energi = stressLevel >= 7 ? 'Sangat Ringan' : 'Ringan';
    await query(
      `INSERT INTO action_plans (session_id, hari, tugas, kategori_energi, selesai)
       VALUES (1, $1, $2, $3, FALSE);`,
      [`Sesi ${kategori}`, microHabit, energi]
    );

    return NextResponse.json({
      crisis: false,
      guardrailStatus,
      latencyMs: Date.now() - startTime,
      reframe: reframeText,
      microHabit,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message, guardrailStatus: 'Fallback Aman' },
      { status: 500 }
    );
  }
}
