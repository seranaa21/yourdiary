'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Leaf, Search, Hand, Flower2 } from 'lucide-react';
import GameShell from './GameShell';
import PopGame from './PopGame';
import LeafStream from './LeafStream';
import ThoughtDetective from './ThoughtDetective';
import SqueezeRelease from './SqueezeRelease';
import GoodThings from './GoodThings';

const GAMES = [
  {
    id: 'pop',
    icon: Sparkles,
    title: 'Letupkan Beban',
    tech: 'Menuliskan dan melepas perasaan (eksternalisasi)',
    time: '3 menit',
    why: 'Menulis beban membuatnya keluar dari kepala dan lebih mudah dilihat dari jarak.',
    desc: 'Tulis beberapa hal yang membebani pikiranmu. Tiap beban jadi gelembung yang melayang naik. Ketuk untuk meletupkannya. Tulisanmu tidak dikirim dan tidak disimpan.',
    Comp: PopGame,
  },
  {
    id: 'leaf',
    icon: Leaf,
    title: 'Daun di Sungai',
    tech: 'ACT: defusi kognitif',
    time: '3 menit',
    why: 'Melihat pikiran sebagai "sesuatu yang lewat", bukan kebenaran yang harus dilawan.',
    desc: 'Tulis pikiran yang mengganggumu. Ia akan jadi daun yang hanyut di sungai. Tugasmu hanya memperhatikan, tanpa menahan atau melawannya.',
    Comp: LeafStream,
  },
  {
    id: 'detective',
    icon: Search,
    title: 'Detektif Pikiran',
    tech: 'CBT: mengenali distorsi kognitif',
    time: '4 menit',
    why: 'Pikiran negatif sering memakai pola yang sama. Mengenali polanya melemahkan cengkeramannya.',
    desc: 'Kamu akan membaca beberapa pikiran negatif, menebak pola berpikir yang keliru di baliknya, lalu memilih sudut pandang yang lebih seimbang.',
    Comp: ThoughtDetective,
  },
  {
    id: 'squeeze',
    icon: Hand,
    title: 'Remas dan Lepas',
    tech: 'Relaksasi otot progresif',
    time: '2 menit',
    why: 'Mengencangkan otot lalu melepasnya membantu tubuh merasakan perbedaan tegang dan rileks.',
    desc: 'Tekan dan tahan lingkaran untuk mengencangkan satu kelompok otot, lalu lepaskan dan rasakan bedanya. Lewati bagian yang terasa nyeri.',
    Comp: SqueezeRelease,
  },
  {
    id: 'good',
    icon: Flower2,
    title: 'Taman Tiga Hal Baik',
    tech: 'Psikologi positif: latihan syukur',
    time: '3 menit',
    why: 'Mencatat hal baik membantu otak memperhatikan hal-hal yang berjalan baik, bukan hanya yang buruk.',
    desc: 'Tulis tiga hal baik hari ini, sekecil apa pun. Tiap hal menjadi bunga yang tumbuh di tamanmu dan tersimpan di perangkat ini.',
    Comp: GoodThings,
  },
];

export default function GamesTab({ goTo }) {
  const [active, setActive] = useState(null);
  const [stats, setStats] = useState({ n: 0, avg: 0 });

  useEffect(() => {
    if (active) return;
    try {
      const log = JSON.parse(localStorage.getItem('tb_game_log') || '[]');
      const avg = log.length ? log.reduce((a, l) => a + (l.before - l.after), 0) / log.length : 0;
      setStats({ n: log.length, avg });
    } catch {}
  }, [active]);

  const game = GAMES.find((g) => g.id === active);
  if (game) {
    const { Comp } = game;
    return (
      <GameShell key={game.id} game={game} onBack={() => setActive(null)} goTo={goTo}>
        {({ finish }) => <Comp onFinish={finish} />}
      </GameShell>
    );
  }

  return (
    <section aria-label="Daftar game">
      <h2 className="font-display text-xl font-bold text-lagoon-dark">Game untuk meringankan beban</h2>
      <p className="mt-1 text-sm text-ink/70">
        Setiap game memakai teknik psikologi yang berbeda. Kamu menilai perasaanmu sebelum dan sesudah, jadi kamu bisa melihat mana yang paling cocok untukmu.
      </p>

      {stats.n > 0 && (
        <p className="mt-3 rounded-2xl bg-lagoon-soft px-4 py-3 text-sm text-lagoon-dark">
          Kamu sudah menyelesaikan {stats.n} sesi.{' '}
          {stats.avg > 0
            ? `Rata-rata bebanmu turun ${stats.avg.toFixed(1)} poin setelah latihan.`
            : 'Terus coba, tiap orang cocok dengan latihan yang berbeda.'}
        </p>
      )}

      <ul className="mt-4 space-y-3">
        {GAMES.map((g) => (
          <li key={g.id}>
            <button
              onClick={() => setActive(g.id)}
              className="flex w-full items-start gap-4 rounded-3xl bg-white p-5 text-left shadow-sm hover:bg-lagoon-soft/60"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lagoon-soft text-lagoon">
                <g.icon size={24} aria-hidden />
              </span>
              <span className="flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-lg font-bold">{g.title}</span>
                  <span className="shrink-0 text-xs text-ink/50">{g.time}</span>
                </span>
                <span className="block text-sm font-medium text-dusk">{g.tech}</span>
                <span className="mt-1 block text-sm text-ink/70">{g.why}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
