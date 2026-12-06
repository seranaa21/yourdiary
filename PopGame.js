'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus, X, Volume2, VolumeX } from 'lucide-react';
import BreathingGuide from '../BreathingGuide';

const BUBBLE_TONES = ['#BFE3E0', '#D3D5F0', '#F6E2B0', '#F4C9C3', '#CFE8C4'];
const AFFIRMATIONS = [
  'Satu beban terlepas.',
  'Kamu sudah berusaha keras.',
  'Boleh istirahat sebentar.',
  'Perasaanmu valid.',
  'Pelan-pelan saja, tidak apa-apa.',
  'Kamu tidak harus menanggungnya sendirian.',
  'Hembuskan napasmu pelan-pelan.',
];

function makeBubble(id, text, fresh = false) {
  const size = text ? Math.min(150, 96 + text.length * 1.8) : 64 + Math.random() * 40;
  return {
    id,
    text,
    size,
    x: 2 + Math.random() * 70,
    tone: BUBBLE_TONES[id % BUBBLE_TONES.length],
    dur: 9 + Math.random() * 6,
    delay: fresh ? 0 : -Math.random() * 10,
    sway: 2.5 + Math.random() * 2,
    ys: `${8 + Math.random() * 55}%`,
  };
}

export default function PopGame({ onFinish }) {
  const [mode, setMode] = useState('idle'); // idle | play | free | done
  const [draft, setDraft] = useState('');
  const [burdens, setBurdens] = useState([]);
  const [bubbles, setBubbles] = useState([]);
  const [roundTotal, setRoundTotal] = useState(0);
  const [roundPopped, setRoundPopped] = useState(0);
  const [combo, setCombo] = useState(0);
  const [best, setBest] = useState(0);
  const [particles, setParticles] = useState([]);
  const [toast, setToast] = useState(null);
  const [muted, setMuted] = useState(false);

  const idRef = useRef(0);
  const arenaRef = useRef(null);
  const audioRef = useRef(null);
  const lastPopRef = useRef(0);
  const comboRef = useRef(0);
  const toastTimer = useRef(null);

  function addBurden(e) {
    e.preventDefault();
    const t = draft.trim();
    if (!t || burdens.length >= 12) return;
    setBurdens((b) => [...b, t.slice(0, 40)]);
    setDraft('');
  }

  function resetStats() {
    setRoundPopped(0);
    setCombo(0);
    setBest(0);
    comboRef.current = 0;
    setParticles([]);
    setToast(null);
  }

  function start() {
    if (!burdens.length) return;
    resetStats();
    setBubbles(burdens.map((t) => makeBubble(++idRef.current, t)));
    setRoundTotal(burdens.length);
    setMode('play');
  }

  function startFree() {
    resetStats();
    setBubbles(Array.from({ length: 6 }, () => makeBubble(++idRef.current, '')));
    setRoundTotal(0);
    setMode('free');
  }

  function playAgain() {
    setBubbles([]);
    setBurdens([]);
    setMode('idle');
  }

  // Mode bebas: gelembung baru muncul terus
  useEffect(() => {
    if (mode !== 'free') return;
    const t = setInterval(() => {
      setBubbles((b) => (b.length >= 10 ? b : [...b, makeBubble(++idRef.current, '', true)]));
    }, 1200);
    return () => clearInterval(t);
  }, [mode]);

  // Semua beban habis diletupkan: lanjut ke layar napas
  useEffect(() => {
    if (mode === 'play' && roundTotal > 0 && bubbles.length === 0) {
      const t = setTimeout(() => setMode('done'), 800);
      return () => clearTimeout(t);
    }
  }, [mode, roundTotal, bubbles.length]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  function playPop() {
    if (muted) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = (audioRef.current ||= new Ctx());
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520 + Math.random() * 300, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);
    } catch {}
  }

  function pop(e, b) {
    const arena = arenaRef.current?.getBoundingClientRect();
    const r = e.currentTarget.getBoundingClientRect();
    const cx = arena ? r.left - arena.left + r.width / 2 : 0;
    const cy = arena ? r.top - arena.top + r.height / 2 : 0;

    const burst = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
      const d = 40 + Math.random() * 45;
      return { id: `${b.id}-${i}`, x: cx, y: cy, dx: Math.cos(a) * d, dy: Math.sin(a) * d, color: b.tone };
    });
    const ring = { id: `${b.id}-ring`, ring: true, x: cx, y: cy, size: b.size, color: b.tone };
    const ids = new Set([...burst.map((p) => p.id), ring.id]);
    setParticles((p) => [...p, ring, ...burst]);
    setTimeout(() => setParticles((p) => p.filter((x) => !ids.has(x.id))), 700);

    playPop();
    if (navigator.vibrate) navigator.vibrate(15);

    const now = Date.now();
    const c = now - lastPopRef.current < 2000 ? comboRef.current + 1 : 1;
    lastPopRef.current = now;
    comboRef.current = c;
    setCombo(c);
    setBest((m) => Math.max(m, c));

    setToast({ id: b.id, text: b.text, msg: AFFIRMATIONS[Math.floor(Math.random() * AFFIRMATIONS.length)] });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 1900);

    setRoundPopped((n) => n + 1);
    setBubbles((prev) => prev.filter((x) => x.id !== b.id));
  }

  const pct = roundTotal ? Math.round((roundPopped / roundTotal) * 100) : 0;

  return (
    <section aria-label="Mini-game Letupkan Beban">
      {mode === 'idle' && (
        <>
          <p className="mt-1 text-sm text-ink/70">
            Tulis beberapa hal yang membebani pikiranmu. Tiap beban jadi gelembung yang melayang naik. Ketuk untuk meletupkannya. Tidak ada yang dikirim atau disimpan.
          </p>

          <form onSubmit={addBurden} className="mt-4 flex gap-2">
            <label htmlFor="beban" className="sr-only">Beban pikiran</label>
            <input
              id="beban"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={40}
              placeholder="Contoh: deadline yang menumpuk"
              className="min-h-11 flex-1 rounded-2xl border border-ink/15 bg-white px-4 text-[15px] outline-none focus:border-lagoon"
            />
            <button className="flex items-center gap-1 rounded-2xl bg-lagoon px-4 font-medium text-white hover:bg-lagoon-dark">
              <Plus size={18} aria-hidden /> Tambah
            </button>
          </form>

          {burdens.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Daftar beban">
              {burdens.map((t, i) => (
                <li key={i} className="flex items-center gap-1 rounded-full bg-white py-1.5 pl-3 pr-1.5 text-sm shadow-sm">
                  {t}
                  <button
                    onClick={() => setBurdens((b) => b.filter((_, j) => j !== i))}
                    aria-label={`Hapus ${t}`}
                    className="grid h-6 w-6 place-items-center rounded-full text-ink/50 hover:bg-mist"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <button
              onClick={start}
              disabled={!burdens.length}
              className="rounded-2xl bg-lagoon py-3.5 font-semibold text-white hover:bg-lagoon-dark disabled:opacity-40"
            >
              Mulai letupkan{burdens.length ? ` (${burdens.length})` : ''}
            </button>
            <button
              onClick={startFree}
              className="rounded-2xl bg-white py-3.5 font-semibold text-lagoon-dark shadow-sm hover:bg-lagoon-soft"
            >
              Mode bebas, tanpa menulis
            </button>
          </div>
        </>
      )}

      {(mode === 'play' || mode === 'free') && (
        <>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1">
              {mode === 'play' ? (
                <>
                  <div className="flex justify-between text-xs font-medium text-ink/70">
                    <span>Beban terlepas: {roundPopped} dari {roundTotal}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
                    <div className="h-full rounded-full bg-lagoon transition-all duration-300" style={{ width: `${pct}%` }} />
                  </div>
                </>
              ) : (
                <p className="text-sm font-medium text-ink/70">Diletupkan: {roundPopped}</p>
              )}
            </div>
            <button
              onClick={() => setMuted((m) => !m)}
              aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
              aria-pressed={muted}
              className="grid h-10 w-10 place-items-center rounded-full bg-white text-ink/70 shadow-sm hover:bg-lagoon-soft"
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
            <button
              onClick={() => setMode('done')}
              className="rounded-full bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-lagoon-soft"
            >
              Selesai
            </button>
          </div>

          <div
            ref={arenaRef}
            className="relative mt-3 h-[26rem] select-none overflow-hidden rounded-3xl bg-gradient-to-t from-lagoon-soft via-white to-dusk-soft shadow-inner"
          >
            <ul>
              {bubbles.map((b) => (
                <li
                  key={b.id}
                  className="floater absolute"
                  style={{
                    left: `min(${b.x}%, calc(100% - ${b.size}px))`,
                    bottom: '-160px',
                    width: b.size,
                    height: b.size,
                    '--dur': `${b.dur}s`,
                    '--delay': `${b.delay}s`,
                    '--ys': b.ys,
                  }}
                >
                  <button
                    onClick={(e) => pop(e, b)}
                    aria-label={b.text ? `Letupkan: ${b.text}` : 'Letupkan gelembung'}
                    className="sway grid h-full w-full place-items-center rounded-full p-3 text-center text-xs font-semibold leading-tight text-ink shadow-md ring-1 ring-white/70"
                    style={{
                      '--sway': `${b.sway}s`,
                      background: `radial-gradient(circle at 30% 28%, rgba(255,255,255,.95) 0 8%, ${b.tone} 55%, ${b.tone} 100%)`,
                    }}
                  >
                    {b.text && <span className="line-clamp-4 break-words">{b.text}</span>}
                  </button>
                </li>
              ))}
            </ul>

            {particles.map((p) =>
              p.ring ? (
                <span
                  key={p.id}
                  className="ring-pop pointer-events-none"
                  style={{ left: p.x, top: p.y, width: p.size, height: p.size, borderColor: p.color }}
                />
              ) : (
                <span
                  key={p.id}
                  className="particle pointer-events-none"
                  style={{ left: p.x, top: p.y, background: p.color, '--dx': `${p.dx}px`, '--dy': `${p.dy}px` }}
                />
              )
            )}

            {combo >= 2 && (
              <div key={combo} className="msg-in pointer-events-none absolute right-3 top-3 rounded-full bg-sun px-3 py-1 text-sm font-bold text-ink shadow">
                Kombo x{combo}
              </div>
            )}

            {toast && (
              <div key={toast.id} className="msg-in pointer-events-none absolute inset-x-3 bottom-3 rounded-2xl bg-white/90 px-4 py-2.5 text-center text-sm shadow">
                {toast.text && <span className="block text-xs text-ink/50 line-through">{toast.text}</span>}
                <span className="font-semibold text-lagoon-dark">{toast.msg}</span>
              </div>
            )}

            {mode === 'free' && bubbles.length === 0 && (
              <p className="absolute inset-0 grid place-items-center text-ink/50">Gelembung baru sedang naik...</p>
            )}
          </div>
        </>
      )}

      {mode === 'done' && (
        <div className="mt-4 rounded-3xl bg-white p-6 text-center shadow-sm">
          <h3 className="font-display text-lg font-bold">
            {roundPopped > 0 ? `Kamu melepaskan ${roundPopped} beban.` : 'Tidak apa-apa kalau belum ada yang dilepas.'}
          </h3>
          {best >= 2 && <p className="mt-1 text-sm text-ink/60">Kombo terbaikmu: x{best}</p>}
          <p className="mt-2 text-sm text-ink/70">Sebelum lanjut, coba ikuti napas ini beberapa putaran.</p>
          <BreathingGuide />
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <button onClick={playAgain} className="rounded-2xl bg-mist px-6 py-3 font-semibold hover:bg-lagoon-soft">
              Letupkan beban lain
            </button>
            <button onClick={onFinish} className="rounded-2xl bg-lagoon px-6 py-3 font-semibold text-white hover:bg-lagoon-dark">
              Selesai, nilai perasaanku
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

