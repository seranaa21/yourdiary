'use client';

import { useEffect, useState } from 'react';

const PROMPTS = [
  'Apa satu hal kecil yang berjalan baik hari ini?',
  'Siapa atau apa yang kamu syukuri hari ini?',
  'Apa satu hal yang berhasil kamu lakukan hari ini, sekecil apa pun?',
];
const FLOWERS = ['🌸', '🌼', '🌷', '🌻', '🌺'];
const KEY = 'tb_garden';
const fmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });

export default function GoodThings({ onFinish }) {
  const [garden, setGarden] = useState([]);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    try {
      setGarden(JSON.parse(localStorage.getItem(KEY) || '[]'));
    } catch {}
  }, []);

  function plant(e) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const item = { id: Date.now(), text: text.slice(0, 120), date: Date.now(), icon: FLOWERS[garden.length % FLOWERS.length] };
    const next = [...garden, item].slice(-60);
    setGarden(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    setDraft('');
    setSelected(item.id);
    setStep((s) => s + 1);
  }

  const finished = step >= PROMPTS.length;
  const sel = garden.find((g) => g.id === selected);

  return (
    <div>
      {!finished ? (
        <form onSubmit={plant} className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-ink/55">Bunga {step + 1} dari {PROMPTS.length}</p>
          <label htmlFor="baik" className="mt-1 block font-display text-lg font-bold leading-snug">{PROMPTS[step]}</label>
          <input
            id="baik"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={120}
            placeholder="Contoh: kopi pagi yang enak"
            className="mt-3 min-h-11 w-full rounded-2xl border border-ink/15 px-4 text-[15px] outline-none focus:border-lagoon"
          />
          <button disabled={!draft.trim()} className="mt-3 w-full rounded-2xl bg-lagoon py-3 font-semibold text-white hover:bg-lagoon-dark disabled:opacity-40">
            Tanam bunga
          </button>
        </form>
      ) : (
        <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
          <h3 className="font-display text-lg font-bold">Tiga bunga baru sudah tumbuh</h3>
          <p className="mt-2 text-[15px] leading-relaxed">
            Hal-hal baik ini nyata, walau hari terasa berat. Kamu bisa kembali ke taman ini kapan saja saat butuh diingatkan.
          </p>
          <button onClick={onFinish} className="mt-4 rounded-2xl bg-lagoon px-6 py-3 font-semibold text-white hover:bg-lagoon-dark">
            Selesai, nilai perasaanku
          </button>
        </div>
      )}

      <section aria-label="Tamanmu" className="mt-4 rounded-3xl bg-gradient-to-b from-lagoon-soft to-white p-5 shadow-sm">
        <h3 className="font-display text-base font-bold">Tamanmu ({garden.length} bunga)</h3>
        {garden.length === 0 ? (
          <p className="mt-2 text-sm text-ink/60">Masih kosong. Tanam bunga pertamamu di atas.</p>
        ) : (
          <>
            <ul className="mt-3 flex flex-wrap gap-1">
              {garden.map((g) => (
                <li key={g.id}>
                  <button
                    onClick={() => setSelected(g.id)}
                    aria-label={`Bunga: ${g.text}`}
                    className={`msg-in grid h-11 w-11 place-items-center rounded-full text-2xl hover:bg-white ${selected === g.id ? 'bg-white shadow' : ''}`}
                  >
                    {g.icon}
                  </button>
                </li>
              ))}
            </ul>
            <p role="status" className="mt-3 min-h-[2.5rem] rounded-2xl bg-white/80 px-4 py-2 text-sm">
              {sel ? <>&ldquo;{sel.text}&rdquo; <span className="text-ink/50">({fmt.format(new Date(sel.date))})</span></> : 'Ketuk sebuah bunga untuk mengingat kembali.'}
            </p>
          </>
        )}
        <p className="mt-2 text-xs text-ink/50">Taman hanya tersimpan di perangkat ini, tidak dikirim ke server.</p>
      </section>
    </div>
  );
}
