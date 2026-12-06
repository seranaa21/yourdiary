import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import { query } from '@/lib/db';

const CRISIS_KEYWORDS = [
  'bunuh diri',
  'akhiri hidup',
  'menyakiti diri',
  'self harm',
  'ingin mati',
];

function buildNaturalFallback(message, kategori) {
  const lower = message.toLowerCase();

  if (lower.includes('capek') || lower.includes('lelah') || lower.includes('burnout')) {
    return 'Kedengarannya kamu lagi bener-bener kehabisan energi ya. Nggak apa-apa kok kalau sekarang rasanya berat—kalau boleh cerita, hal apa yang paling bikin kamu ngerasa secapek ini akhir-akhir ini?';
  }
  if (lower.includes('skripsi') || lower.includes('tugas') || lower.includes('dosen') || lower.includes('kuliah')) {
    return 'Urusan kuliah dan revisian emang sering bikin kepala penuh ya. Sekarang bagian mana yang paling bikin kamu kepikiran terus?';
  }
  if (lower.includes('bingung') || lower.includes('stres') || lower.includes('pusing')) {
    return 'Pasti rasanya nggak nyaman banget kalau lagi numpuk dan bikin bingung gitu. Cerita aja pelan-pelan, apa yang sebenarnya lagi paling ngeganjel di pikiranmu sekarang?';
  }

  return `Ceritain aja pelan-pelan, aku di sini buat dengerin kok. Soal hal di ${kategori.toLowerCase()} tadi, bagian mana yang paling bikin kamu ngerasa berat sekarang?`;
}

export async function POST(request) {
  const startTime = Date.now();
  try {
    const { message, kategori = 'Diri Sendiri' } = await request.json();

    if (!message || !message.trim()) {
      return NextResponse.json({ error: 'Pesan curhat tidak boleh kosong.' }, { status: 400 });
    }

    const lowerMsg = message.toLowerCase();

    const isCrisis = CRISIS_KEYWORDS.some((kw) => lowerMsg.includes(kw));
    if (isCrisis) {
      return NextResponse.json({
        crisis: true,
        guardrail: 'Safety Gate: Darurat Terdeteksi',
        latencyMs: Date.now() - startTime,
        reply:
          'Aku ikut ngerasain betapa beratnya kondisi kamu sekarang, dan keselamatanmu jauh lebih penting dari apa pun. Tolong segera hubungi Layanan Darurat 119 (ekstensi 8) atau orang terdekat yang kamu percaya biar kamu nggak sendirian menghadapi ini.',
      });
    }

    try {
      await query(
        `INSERT INTO chat_messages (session_id, sender, message_text) VALUES (1, 'user', $1);`,
        [message]
      );
    } catch (_) {}

    let replyText = '';

    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const prompt = `Kamu adalah Teman Bicara, teman ngobrol yang hangat, santai, dan empatik untuk mendengarkan curhat pengguna (NON-KLINIS).

Gaya bicara & aturan wajib:
1. Balas dengan bahasa Indonesia sehari-hari yang natural, mengalir, dan hangat seperti teman dekat yang benar-benar mendengarkan—bukan seperti robot, konselor kaku, atau artikel motivasi.
2. JANGAN gunakan format poin-poin, checklist, atau langkah-langkah kaku. Gunakan 1–2 paragraf obrolan singkat yang enak dibaca.
3. JANGAN mengulang-ulang kalimat template seperti "Aku dengar ceritamu di kategori...". Langsung tanggapi inti perasaan dan cerita pengguna.
4. Validasi perasaannya secara tulus, lalu ajukan maksimal 1 pertanyaan obrolan ringan yang bikin pengguna nyaman bercerita lebih lanjut (atau cukup temani kalau pengguna hanya ingin didengarkan).
5. Dilarang memberikan diagnosis medis/psikologis dan jangan menyodorkan daftar tempat wisata/healing kecuali pengguna bertanya langsung.

Konteks topik: ${kategori}
Pesan pengguna: "${message}"`;

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        if (response.text && response.text.trim().length > 0) {
          replyText = response.text.trim();
        }
      } catch (aiErr) {
        replyText = '';
      }
    }

    if (!replyText) {
      replyText = buildNaturalFallback(message, kategori);
    }

    try {
      await query(
        `INSERT INTO chat_messages (session_id, sender, message_text) VALUES (1, 'ai', $1);`,
        [replyText]
      );
    } catch (_) {}

    return NextResponse.json({
      crisis: false,
      guardrail: 'Aman (Non-Klinis) • Ruang Curhat Natural',
      latencyMs: Date.now() - startTime,
      reply: replyText,
    });
  } catch (error) {
    return NextResponse.json(
      {
        crisis: false,
        guardrail: 'Fallback Aman',
        latencyMs: Date.now() - startTime,
        reply:
          'Maaf ya, koneksiku barusan agak tersendat. Coba kirim ulang ceritamu pelan-pelan, aku masih di sini buat dengerin kok.',
      },
      { status: 200 }
    );
  }
}
