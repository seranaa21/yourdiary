'use client';

import { useState } from 'react';

const TYPES = [
  { id: 'mind', label: 'Membaca pikiran', hint: 'Yakin tahu isi pikiran orang lain tanpa bukti.' },
  { id: 'catastrophe', label: 'Membesar-besarkan', hint: 'Membayangkan hasil terburuk sebagai hal yang pasti terjadi.' },
  { id: 'bw', label: 'Hitam-putih', hint: 'Hanya ada sukses total atau gagal total, tanpa tengah-tengah.' },
  { id: 'blame', label: 'Menyalahkan diri', hint: 'Merasa semua kejadian buruk adalah salahmu.' },
  { id: 'should', label: 'Seharusnya', hint: 'Aturan kaku tentang bagaimana kamu atau hidup harus berjalan.' },
  { id: 'overgen', label: 'Generalisasi berlebihan', hint: 'Satu kejadian dianggap pola yang akan selalu berulang.' },
];

const TOXIC = 'Tidak ada yang perlu dikhawatirkan, semuanya pasti baik-baik saja.';
const TOXIC_NOTE = 'Terlalu memaksa positif. Perasaanmu tetap valid, dan kita mencari sudut pandang yang realistis, bukan sekadar menyenangkan.';

const THOUGHTS = [
  {
    text: 'Dia belum membalas chatku. Pasti dia benci aku.',
    type: 'mind',
    good: 'Mungkin dia sedang sibuk. Aku bisa menunggu atau bertanya lagi nanti.',
    bad: 'Orang yang tidak membalas pasti memang tidak peduli padaku.',
  },
  {
    text: 'Presentasiku tadi ada yang salah. Berarti aku gagal total.',
    type: 'bw',
    good: 'Ada bagian yang kurang, tapi ada juga yang berjalan baik. Aku bisa memperbaikinya.',
    bad: 'Kalau tidak sempurna, ya sama saja dengan gagal.',
  },
  {
    text: 'Kalau aku telat mengumpulkan tugas ini, hidupku hancur.',
    type: 'catastrophe',
    good: 'Telat itu tidak enak, tapi biasanya ada konsekuensi yang bisa ditangani. Aku bisa bicara dengan dosen atau atasan.',
    bad: 'Satu kesalahan ini pasti akan merusak semua rencanaku.',
  },
  {
    text: 'Temanku terlihat murung. Pasti gara-gara aku.',
    type: 'blame',
    good: 'Ada banyak kemungkinan penyebab murungnya. Aku bisa bertanya apakah dia baik-baik saja.',
    bad: 'Semua suasana buruk di sekitarku memang selalu karena aku.',
  },
  {
    text: 'Aku seharusnya sudah sukses di umur segini.',
    type: 'should',
    good: 'Setiap orang punya waktu yang berbeda. Aku bisa menilai kemajuanku dari titik awalku sendiri.',
    bad: 'Aku memang terlambat dari semua orang dan tidak akan bisa mengejar.',
  },
  {
    text: 'Aku ditolak sekali, berarti aku akan selalu ditolak.',
    type: 'overgen',
    good: 'Penolakan ini terjadi sekali, dalam situasi tertentu. Itu belum menjadi pola.',
    bad: 'Penolakan ini membuktikan bahwa aku memang tidak layak diterima di mana pun.',
  },
];

function shuffle(a) {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

function buildOptions(t) {
  return shuffle([
    { t: t.good, ok: true, note: 'Tepat. Sudut pandang ini mengakui perasaanmu tanpa melompat ke kesimpulan.' },
    { t: TOXIC, ok: false, note: TOXIC_NOTE },
    { t: t.bad, ok: false, note: 'Ini masih memakai pola berpikir yang sama, hanya dengan kata-kata berbeda.' },
  ]);
}

export default function ThoughtDetective({ onFinish }) {
  const [order] = useState(() => shuffle(THOUGHTS));
  const [i, setI] = useState(0);
  const [step, setStep] = useState('type'); // type | typeDone | balance | balanceDone
  const [picked, setPicked] = useState(null);
  const [options, setOptions] = useState(() => buildOptions(order[0]));
  const [score, setScore] = useState({ type: 0, balance: 0 });
  const finished = i >= order.length;
  const t = order[i];

  function chooseType(id) {
    setPicked(id);
    if (id === t.type) setScore((s) => ({ ...s, type: s.type + 1 }));
    setStep('typeDone');
  }

  function chooseBalance(o) {
    setPicked(o);
    if (o.ok) setScore((s) => ({ ...s, balance: s.balance + 1 }));
    setStep('balanceDone');
  }

  function next() {
    const n = i + 1;
    setI(n);
    setPicked(null);
    setStep('type');
    if (n < order.length) setOptions(buildOptions(order[n]));
  }

  if (finished) {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <h3 className="font-display text-lg font-bold">Penyelidikan selesai</h3>
        <p className="mt-2 text-[15px] leading-relaxed">
          Kamu mengenali pola {score.type} dari {order.length} pikiran dan memilih sudut pandang seimbang {score.balance} kali.
        </p>
        <p className="mt-2 text-sm text-ink/70">
          Pola-pola ini bisa muncul di pikiranmu sehari-hari. Saat kamu menyadarinya dan menamainya, jaraknya dengan dirimu sudah bertambah.
        </p>
        <button onClick={onFinish} className="mt-5 rounded-2xl bg-lagoon px-6 py-3 font-semibold text-white hover:bg-lagoon-dark">
          Selesai, nilai perasaanku
        </button>
      </div>
    );
  }

  const typeObj = TYPES.find((x) => x.id === t.type);

  return (
    <div>
      <p className="text-xs font-medium text-ink/55">Pikiran {i + 1} dari {order.length}</p>
      <blockquote className="mt-1 rounded-3xl bg-white p-5 font-display text-lg font-bold leading-snug shadow-sm">
        &ldquo;{t.text}&rdquo;
      </blockquote>

      {(step === 'type' || step === 'typeDone') && (
        <div className="mt-4">
          <p className="text-sm font-semibold">Pola berpikir apa yang paling terlihat di sini?</p>
          <ul className="mt-2 space-y-2">
            {TYPES.map((x) => {
              const chosen = picked === x.id;
              const correct = step === 'typeDone' && x.id === t.type;
              const wrong = step === 'typeDone' && chosen && x.id !== t.type;
              return (
                <li key={x.id}>
                  <button
                    onClick={() => chooseType(x.id)}
                    disabled={step === 'typeDone'}
                    className={`w-full rounded-2xl border px-4 py-3 text-left ${
                      correct ? 'border-lagoon bg-lagoon-soft' : wrong ? 'border-alert bg-alert-soft' : 'border-ink/10 bg-white hover:border-lagoon'
                    }`}
                  >
                    <span className="block text-[15px] font-semibold">{x.label}</span>
                    <span className="block text-xs text-ink/60">{x.hint}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          {step === 'typeDone' && (
            <div role="status" className="mt-3 rounded-2xl bg-sun-soft p-4 text-sm">
              <p className="font-semibold">{picked === t.type ? 'Tepat.' : `Hampir. Pola yang paling cocok: ${typeObj.label}.`}</p>
              <p className="mt-1 text-ink/80">{typeObj.hint}</p>
              <button onClick={() => setStep('balance')} className="mt-3 rounded-full bg-lagoon px-5 py-2 font-semibold text-white hover:bg-lagoon-dark">
                Lanjut: cari sudut pandang seimbang
              </button>
            </div>
          )}
        </div>
      )}

      {(step === 'balance' || step === 'balanceDone') && (
        <div className="mt-4">
          <p className="text-sm font-semibold">Mana pikiran pengganti yang paling seimbang?</p>
          <ul className="mt-2 space-y-2">
            {options.map((o, k) => {
              const chosen = picked === o;
              const showOk = step === 'balanceDone' && o.ok;
              const showBad = step === 'balanceDone' && chosen && !o.ok;
              return (
                <li key={k}>
                  <button
                    onClick={() => chooseBalance(o)}
                    disabled={step === 'balanceDone'}
                    className={`w-full rounded-2xl border px-4 py-3 text-left text-[15px] ${
                      showOk ? 'border-lagoon bg-lagoon-soft' : showBad ? 'border-alert bg-alert-soft' : 'border-ink/10 bg-white hover:border-lagoon'
                    }`}
                  >
                    {o.t}
                  </button>
                </li>
              );
            })}
          </ul>
          {step === 'balanceDone' && (
            <div role="status" className="mt-3 rounded-2xl bg-sun-soft p-4 text-sm">
              <p>{picked.note}</p>
              {!picked.ok && <p className="mt-1 font-medium">Yang paling seimbang: &ldquo;{t.good}&rdquo;</p>}
              <button onClick={next} className="mt-3 rounded-full bg-lagoon px-5 py-2 font-semibold text-white hover:bg-lagoon-dark">
                {i === order.length - 1 ? 'Lihat hasil' : 'Pikiran berikutnya'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
