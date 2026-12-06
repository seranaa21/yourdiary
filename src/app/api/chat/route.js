import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const CRISIS_KEYWORDS = [
  'bunuh diri',
  'akhiri hidup',
  'menyakiti diri',
  'self harm',
  'ingin mati',
];

export async function POST(request) {
  const startTime = Date.now();
  try {
    const body = await request.json();
    const { message, kategori = 'Diri Sendiri' } = body;

    if (typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Pesan curhat tidak boleh kosong.' }, { status: 400 });
    }

    const lowerMsg = message.toLowerCase();
    const category = typeof kategori === 'string' ? kategori : 'Diri Sendiri';
    const history = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (item) =>
              item &&
              (item.sender === 'user' || item.sender === 'ai') &&
              typeof item.text === 'string'
          )
          .map((item) => ({
            sender: item.sender,
            text: item.text.slice(0, 1000),
          }))
      : [];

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

    if (!process.env.GEMINI_API_KEY) {
      console.error('Chat unavailable: GEMINI_API_KEY is not configured.');
      return NextResponse.json(
        { error: 'Layanan AI belum dikonfigurasi. Admin perlu memeriksa pengaturan Gemini di Vercel.' },
        { status: 503 }
      );
    }

    const conversation = history
      .map((item) => `${item.sender === 'user' ? 'Pengguna' : 'Teman Bicara'}: ${item.text}`)
      .join('\n');
    const prompt = `Kamu adalah Teman Bicara, teman ngobrol yang hangat, santai, dan empatik untuk mendengarkan curhat pengguna (NON-KLINIS).

Gaya bicara & aturan wajib:
1. Balas dengan bahasa Indonesia sehari-hari yang natural, mengalir, dan hangat seperti teman dekat yang benar-benar mendengarkan—bukan seperti robot, konselor kaku, atau artikel motivasi.
2. JANGAN gunakan format poin-poin, checklist, atau langkah-langkah kaku. Gunakan 1–2 paragraf obrolan singkat yang enak dibaca.
3. JANGAN mengulang-ulang kalimat template seperti "Aku dengar ceritamu di kategori...". Langsung tanggapi inti perasaan dan cerita pengguna.
4. Validasi perasaannya secara tulus, lalu ajukan maksimal 1 pertanyaan obrolan ringan yang bikin pengguna nyaman bercerita lebih lanjut (atau cukup temani kalau pengguna hanya ingin didengarkan).
5. Dilarang memberikan diagnosis medis/psikologis dan jangan menyodorkan daftar tempat wisata/healing kecuali pengguna bertanya langsung.

Riwayat percakapan terakhir:
${conversation || '(Belum ada percakapan sebelumnya)'}

Kategori konteks: ${category}
Pesan terbaru pengguna: "${message}"`;

    let response;
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
    } catch (aiErr) {
      console.error(
        'Gemini chat request failed:',
        aiErr instanceof Error ? aiErr.message : 'Unknown error'
      );
      return NextResponse.json(
        { error: 'Gemini gagal merespons. Periksa API key, kuota, dan akses model di Google AI Studio.' },
        { status: 502 }
      );
    }

    const replyText = response.text?.trim();
    if (!replyText) {
      console.error('Gemini chat request returned an empty response.');
      return NextResponse.json(
        { error: 'Gemini mengirim balasan kosong. Coba kirim pesan lagi.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      crisis: false,
      guardrail: 'Aman (Non-Klinis) • Ruang Curhat Natural',
      latencyMs: Date.now() - startTime,
      reply: replyText,
    });
  } catch (error) {
    console.error(
      'Chat route request failed:',
      error instanceof Error ? error.message : 'Unknown error'
    );
    return NextResponse.json(
      { error: 'Permintaan chat gagal diproses. Coba lagi sebentar.' },
      { status: 500 }
    );
  }
}
