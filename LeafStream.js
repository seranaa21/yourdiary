'use client';

import { useRef, useState } from 'react';
import { Leaf } from 'lucide-react';

const EXAMPLES = ['aku tidak cukup baik', 'aku akan gagal', 'mereka pasti menilaiku buruk'];

export default function LeafStream({ onFinish }) {
  const [draft, setDraft] = useState('');
  const [leaves, setLeaves] = useState([]);
  const [gone, setGone] = useState(0);
  const [added, setAdded] = useState(0);
  const idRef = useRef(0);

  function add(e) {
    e?.preventDefault();
    const t = draft.trim().replace(/^aku sedang berpikir bahwa\s*/i, '');
    if (!t) return;
    idRef.current += 1;
    const id = idRef.current;
    setLeaves((l) => [...l, { id, text: t.slice(0, 60), top: 6 + Math.random() * 62, dur: 18 + Math.random() * 6 }]);
    setAdded((n) => n + 1);
    setDraft('');
  }

  function release(id) {
    setLeaves((l) => {
      if (!l.some((x) => x.id === id)) return l;
      setGone((g) => g + 1);
      return l.filter((x) => x.id !== id);
    });
  }

  return (
    <div>
      <p className="text-sm text-ink/70">
        Menulis pikiran dengan awalan &quot;Aku sedang berpikir bahwa...&quot; membantu kita melihatnya sebagai pikiran, bukan fakta.
      </p>

      <form onSubmit={add} className="mt-3">
        <label htmlFor="daun" className="block text-sm font-semibold">Aku sedang berpikir bahwa...</label>
        <div className="mt-1 flex gap-2">
          <input
            id="daun"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={60}
            placeholder="aku tidak cukup baik"
            className="min-h-11 flex-1 rounded-2xl border border-ink/15 bg-white px-4 text-[15px] outline-none focus:border-lagoon"
          />
          <button className="rounded-2xl bg-lagoon px-4 font-medium text-white hover:bg-lagoon-dark">Hanyutkan</button>
        </div>
      </form>

      {added === 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {EXAMPLES.map((t) => (
            <button key={t} onClick={() => setDraft(t)} className="rounded-full bg-white px-3 py-1.5 text-xs text-lagoon-dark shadow-sm hover:bg-lagoon-soft">
              {t}
            </button>
          ))}
        </div>
      )}

      <div className="relative mt-4 h-72 overflow-hidden rounded-3xl bg-gradient-to-b from-lagoon-soft to-dusk-soft">
        <span aria-hidden className="absolute inset-x-0 top-1/4 h-px bg-white/60" />
        <span aria-hidden className="absolute inset-x-0 top-2/4 h-px bg-white/60" />
        <span aria-hidden className="absolute inset-x-0 top-3/4 h-px bg-white/60" />
        {leaves.map((l) => (
          <button
            key={l.id}
            onClick={() => release(l.id)}
            onAnimationEnd={() => release(l.id)}
            aria-label={`Lepaskan pikiran: ${l.text}`}
            className="leaf absolute flex max-w-[70%] items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-left text-sm shadow"
            style={{ top: `${l.top}%`, '--dur': `${l.dur}s` }}
          >
            <Leaf size={16} className="shrink-0 text-lagoon" aria-hidden />
            <span className="line-clamp-2">Aku sedang berpikir bahwa {l.text}</span>
          </button>
        ))}
        {leaves.length === 0 && (
          <p className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-ink/55">
            {added === 0 ? 'Sungainya masih kosong. Tulis satu pikiran di atas.' : 'Semua pikiran sudah hanyut. Tulis lagi kalau masih ada.'}
          </p>
        )}
      </div>

      <p className="mt-3 text-sm text-ink/70">
        {added > 0
          ? 'Perhatikan pikiranmu hanyut. Kamu tidak perlu menahan, membenarkan, atau melawannya. Ketuk daun kalau ingin melepasnya lebih cepat.'
          : 'Tidak ada jawaban benar atau salah.'}
      </p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-medium text-ink/60">Pikiran yang hanyut: {gone}</span>
        <button
          onClick={onFinish}
          disabled={added === 0}
          className="rounded-2xl bg-lagoon px-5 py-2.5 font-semibold text-white hover:bg-lagoon-dark disabled:opacity-40"
        >
          Selesai, nilai perasaanku
        </button>
      </div>
    </div>
  );
}
