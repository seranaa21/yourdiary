'use client';

import { useState } from 'react';
import { ArrowLeft, Phone } from 'lucide-react';

export function logSession(id, before, after) {
  try {
    const list = JSON.parse(localStorage.getItem('tb_game_log') || '[]');
    list.push({ id, before, after, t: Date.now() });
    localStorage.setItem('tb_game_log', JSON.stringify(list.slice(-100)));
  } catch {}
}

function Meter({ id, label, value, setValue }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <div className="mt-3 flex items-center gap-4">
        <input
          id={id}
          type="range"
          min="0"
          max="10"
          step="1"
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
          className="h-2 flex-1 accent-lagoon"
        />
        <span className="w-10 text-center font-display text-3xl font-bold text-lagoon">{value}</span>
      </div>
      <div className="mt-1 flex justify-between text-xs text-ink/55">
        <span>0 = ringan</span>
        <span>10 = sangat berat</span>
      </div>
    </div>
  );
}

export default function GameShell({ game, onBack, goTo, children }) {
  const [stage, setStage] = useState('before'); // before | play | after | result
  const [before, setBefore] = useState(5);
  const [after, setAfter] = useState(5);
  const diff = before - after;

  function showResult() {
    logSession(game.id, before, after);
    setStage('result');
  }

  return (
    <section aria-label={game.title}>
      <button onClick={onBack} className="mb-3 flex items-center gap-1 text-sm font-semibold text-lagoon-dark">
        <ArrowLeft size={16} aria-hidden /> Semua game
      </button>
      <h2 className="font-display text-xl font-bold text-lagoon-dark">{game.title}</h2>
      <p className="text-sm text-ink/60">{game.tech}</p>

      {stage === 'before' && (
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-[15px] leading-relaxed">{game.desc}</p>
          <div className="mt-5">
            <Meter id="before" label="Seberapa berat perasaanmu sekarang?" value={before} setValue={setBefore} />
          </div>
          <button
            onClick={() => setStage('play')}
            className="mt-5 w-full rounded-2xl bg-lagoon py-3.5 font-semibold text-white hover:bg-lagoon-dark"
          >
            Mulai
          </button>
        </div>
      )}

      {stage === 'play' && <div className="mt-4">{children({ finish: () => setStage('after') })}</div>}

      {stage === 'after' && (
        <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm">
          <Meter id="after" label="Sekarang, seberapa berat perasaanmu?" value={after} setValue={setAfter} />
          <button onClick={showResult} className="mt-5 w-full rounded-2xl bg-lagoon py-3.5 font-semibold text-white hover:bg-lagoon-dark">
            Lihat hasilnya
          </button>
        </div>
      )}

      {stage === 'result' && (
        <div className="mt-4 rounded-3xl bg-white p-6 shadow-sm">
          <div className="flex items-center justify-center gap-4 font-display text-4xl font-bold">
            <span className="text-ink/50">{before}</span>
            <span aria-hidden className="text-2xl text-ink/30">&rarr;</span>
            <span className="text-lagoon">{after}</span>
          </div>
          {diff >= 1 && (
            <p className="mt-4 text-center text-[15px] leading-relaxed">
              Bebanmu turun {diff} poin. Kamu sendiri yang membuat perubahan itu. Ingat caranya untuk lain kali.
            </p>
          )}
          {diff === 0 && (
            <p className="mt-4 text-center text-[15px] leading-relaxed">
              Skornya sama, dan itu wajar. Satu latihan tidak selalu cukup. Coba game lain atau ceritakan di Curhat.
            </p>
          )}
          {diff < 0 && (
            <div className="mt-4 text-center text-[15px] leading-relaxed">
              <p>
                Skornya naik sedikit. Kadang perasaan terasa lebih jelas saat kita berhenti menghindarinya, dan itu bukan kegagalan. Coba ceritakan di Curhat atau lakukan latihan napas.
              </p>
              <a href="tel:119" className="mt-3 inline-flex items-center gap-2 rounded-full bg-alert-soft px-4 py-2 text-sm font-semibold text-alert">
                <Phone size={14} aria-hidden /> Terasa terlalu berat? Hubungi 119 (ext. 8)
              </a>
            </div>
          )}
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <button onClick={onBack} className="rounded-2xl bg-mist py-3 font-semibold hover:bg-lagoon-soft">Coba game lain</button>
            <button onClick={() => goTo('chat')} className="rounded-2xl bg-lagoon py-3 font-semibold text-white hover:bg-lagoon-dark">Ceritakan di Ruang Curhat</button>
          </div>
        </div>
      )}
      <p className="mt-4 px-2 text-center text-xs text-ink/50">
        Latihan ini mengadaptasi teknik CBT dan ACT untuk membantu mengelola perasaan sehari-hari. Bukan pengganti terapi atau diagnosis.
      </p>
    </section>
  );
}
