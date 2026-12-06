'use client';

import { useEffect, useRef, useState } from 'react';

const GROUPS = [
  { name: 'Tangan dan lengan', how: 'Kepalkan kedua tangan sekuat yang nyaman.' },
  { name: 'Bahu', how: 'Angkat kedua bahu mendekati telinga.' },
  { name: 'Wajah', how: 'Kerutkan dahi dan pejamkan mata kuat-kuat.' },
  { name: 'Perut', how: 'Kencangkan otot perutmu.' },
  { name: 'Kaki', how: 'Tekuk jari-jari kaki ke bawah dan kencangkan betis.' },
];

const MIN_HOLD = 3000;
const MAX_HOLD = 8000;
const RELAX_MS = 8000;

export default function SqueezeRelease({ onFinish }) {
  const [gi, setGi] = useState(0);
  const [phase, setPhase] = useState('ready'); // ready | tense | relax | done
  const [hint, setHint] = useState('');
  const phaseRef = useRef('ready');
  const startRef = useRef(0);
  const giRef = useRef(0);
  const timers = useRef([]);

  function setP(p) {
    phaseRef.current = p;
    setPhase(p);
  }

  function clearTimers() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  }

  useEffect(() => () => clearTimers(), []);

  function goNext() {
    clearTimers();
    const n = giRef.current + 1;
    if (n >= GROUPS.length) {
      setP('done');
    } else {
      giRef.current = n;
      setGi(n);
      setHint('');
      setP('ready');
    }
  }

  function begin() {
    if (phaseRef.current !== 'ready') return;
    startRef.current = Date.now();
    setHint('');
    setP('tense');
    timers.current.push(setTimeout(end, MAX_HOLD));
  }

  function end() {
    if (phaseRef.current !== 'tense') return;
    clearTimers();
    const held = Date.now() - startRef.current;
    if (held < MIN_HOLD) {
      setP('ready');
      setHint('Tahan sedikit lebih lama, sekitar 5 detik, lalu lepaskan.');
      return;
    }
    setP('relax');
    timers.current.push(setTimeout(goNext, RELAX_MS));
  }

  if (phase === 'done') {
    return (
      <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
        <h3 className="font-display text-lg font-bold">Seluruh tubuhmu sudah dilatih</h3>
        <p className="mt-2 text-[15px] leading-relaxed">
          Tarik napas pelan sekali lagi. Perhatikan bagian tubuh mana yang paling terasa lebih longgar sekarang.
        </p>
        <button onClick={onFinish} className="mt-5 rounded-2xl bg-lagoon px-6 py-3 font-semibold text-white hover:bg-lagoon-dark">
          Selesai, nilai perasaanku
        </button>
      </div>
    );
  }

  const g = GROUPS[gi];
  const scale = phase === 'tense' ? 0.6 : phase === 'relax' ? 1.2 : 1;
  const dur = phase === 'tense' ? 5 : phase === 'relax' ? 8 : 0.4;
  const label = phase === 'ready' ? 'Tekan dan tahan' : phase === 'tense' ? 'Tahan, kencangkan...' : 'Lepaskan';

  return (
    <div className="rounded-3xl bg-white p-6 text-center shadow-sm">
      <p className="text-xs font-medium text-ink/55">Bagian {gi + 1} dari {GROUPS.length}</p>
      <h3 className="mt-1 font-display text-xl font-bold">{g.name}</h3>
      <p className="mt-1 text-[15px] text-ink/80">{g.how}</p>

      <div className="grid h-64 place-items-center">
        <button
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture?.(e.pointerId);
            begin();
          }}
          onPointerUp={end}
          onPointerCancel={end}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              begin();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') end();
          }}
          onContextMenu={(e) => e.preventDefault()}
          disabled={phase === 'relax'}
          aria-label={`${label}. ${g.how}`}
          className={`grid h-44 w-44 touch-none select-none place-items-center rounded-full text-sm font-semibold ${
            phase === 'tense' ? 'bg-dusk text-white' : phase === 'relax' ? 'bg-lagoon-soft text-lagoon-dark' : 'bg-lagoon text-white'
          }`}
          style={{ transform: `scale(${scale})`, transition: `transform ${dur}s ease-out, background-color .3s` }}
        >
          {label}
        </button>
      </div>

      <p role="status" className="min-h-[2.5rem] text-sm text-ink/70">
        {phase === 'relax' ? 'Rasakan perbedaan antara tegang dan rileks di bagian ini.' : hint}
      </p>

      <div className="mt-2 flex items-center justify-between text-sm">
        <span className="text-ink/50">Jika terasa nyeri, lewati bagian ini.</span>
        <button onClick={goNext} className="font-semibold text-lagoon-dark underline">Lewati</button>
      </div>
    </div>
  );
}
