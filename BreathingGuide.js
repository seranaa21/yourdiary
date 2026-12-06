'use client';

import { useEffect, useState } from 'react';

const BREATH_PHASES = [
  { label: 'Duduk nyaman dan bersiap...', s: 2, scale: 0.85 },
  { label: 'Tarik napas lewat hidung', s: 4, scale: 1.35 },
  { label: 'Tahan sebentar', s: 4, scale: 1.35 },
  { label: 'Hembuskan pelan lewat mulut', s: 6, scale: 0.85 },
];

export default function BreathingGuide() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((n) => (n + 1) % BREATH_PHASES.length), BREATH_PHASES[i].s * 1000);
    return () => clearTimeout(t);
  }, [i]);
  const p = BREATH_PHASES[i];
  return (
    <div className="flex flex-col items-center py-6" aria-live="polite">
      <div
        className="grid h-36 w-36 place-items-center rounded-full bg-lagoon-soft"
        style={{ transform: `scale(${p.scale})`, transition: `transform ${p.s}s ease-in-out` }}
      >
        <div className="h-20 w-20 rounded-full bg-lagoon/70" />
      </div>
      <p className="mt-8 text-center font-display text-lg font-semibold text-lagoon-dark">{p.label}</p>
    </div>
  );
}
