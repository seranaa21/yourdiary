// Katalog referensi tempat healing di berbagai kota & pulau di seluruh Indonesia
// Catatan: kisaran biaya bersifat estimasi dan dapat berubah sewaktu-waktu.

export const HEALING_PLACES = [
  {
    id: 'kebun-raya-bogor',
    nama: 'Kebun Raya Bogor',
    kota: 'Bogor',
    provinsi: 'Jawa Barat',
    pulau: 'Jawa',
    area: 'Bogor Tengah, Jawa Barat',
    tipe: 'Taman Botani & Hutan Kota',
    estimasiBiayaLabel: 'Tiket masuk & jajan ringan (~Rp 25.000 - Rp 75.000)',
    perkiraanMin: 25000,
    perkiraanMax: 75000,
    suasana: 'Pepohonan tua rindang dan danau luas untuk jalan santai serta menenangkan pikiran',
    mapsQuery: 'Kebun Raya Bogor Jawa Barat',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kebun+Raya+Bogor+Jawa+Barat',
    langkahHealing: [
      'Grounding 2 menit di area teduh: tarik napas 4 detik, hembuskan 6 detik, dan rasakan pijak kaki.',
      'Jalan santai 20 menit mengikuti jalur hijau tanpa terburu-buru.',
      'Refleksi singkat 3 menit: tuliskan 1 hal yang terasa lebih lega dan 1 langkah kecil berikutnya.',
    ],
  },
  {
    id: 'hutan-kota-gbk-jakarta',
    nama: 'Hutan Kota by Plataran GBK',
    kota: 'Jakarta',
    provinsi: 'DKI Jakarta',
    pulau: 'Jawa',
    area: 'Gelora, Tanah Abang, Jakarta',
    tipe: 'Ruang Terbuka Hijau Perkotaan',
    estimasiBiayaLabel: 'Akses taman & minuman/makanan (~Rp 0 - Rp 120.000)',
    perkiraanMin: 0,
    perkiraanMax: 120000,
    suasana: 'Hamparan rumput hijau di tengah kota untuk rehat singkat setelah aktivitas padat',
    mapsQuery: 'Hutan Kota by Plataran GBK Jakarta',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hutan+Kota+by+Plataran+GBK+Jakarta',
    langkahHealing: [
      'Duduk santai di area terbuka selama 5 menit dan jauhkan layar ponsel sebentar.',
      'Lakukan latihan peregangan bahu serta leher ringan selama 2 menit.',
      'Tentukan 1 tugas paling ringan untuk dikerjakan setelah pulang.',
    ],
  },
  {
    id: 'tebing-keraton-bandung',
    nama: 'Tebing Keraton',
    kota: 'Bandung',
    provinsi: 'Jawa Barat',
    pulau: 'Jawa',
    area: 'Ciburial, Bandung Barat / Bandung',
    tipe: 'Perbukitan & Panorama Hutan Pinus',
    estimasiBiayaLabel: 'Tiket masuk & jajan ringan (~Rp 20.000 - Rp 65.000)',
    perkiraanMin: 20000,
    perkiraanMax: 65000,
    suasana: 'Udara sejuk perbukitan dengan pemandangan hutan pinus yang menenangkan',
    mapsQuery: 'Tebing Keraton Bandung',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Tebing+Keraton+Bandung',
    langkahHealing: [
      'Ambil napas dalam selama 3 menit sambil memandang hamparan pepohonan dari jarak jauh.',
      'Jalan santai pelan dan beri jeda duduk untuk memulihkan energi.',
      'Catat 1 pikiran yang paling mengganggu dan tanyakan apakah perlu diselesaikan hari ini.',
    ],
  },
  {
    id: 'pantai-sanur-bali',
    nama: 'Pantai Sanur',
    kota: 'Denpasar',
    provinsi: 'Bali',
    pulau: 'Bali & Nusa Tenggara',
    area: 'Sanur, Denpasar, Bali',
    tipe: 'Pantai & Jalur Jogging Tepi Laut',
    estimasiBiayaLabel: 'Parkir / akses pantai & minuman (~Rp 10.000 - Rp 85.000)',
    perkiraanMin: 10000,
    perkiraanMax: 85000,
    suasana: 'Ombak relatif tenang dan jalur pejalan kaki tepi pantai yang pas untuk merenung santai',
    mapsQuery: 'Pantai Sanur Bali',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pantai+Sanur+Bali',
    langkahHealing: [
      'Duduk menghadap laut selama 5 menit dan samakan ritme napas dengan debur ombak.',
      'Jalan santai di jalur tepi pantai selama 15-20 menit.',
      'Tutup dengan minum air dan menuliskan 1 hal kecil yang kamu syukuri hari ini.',
    ],
  },
  {
    id: 'danau-toba-samosir-sumut',
    nama: 'Taman Eden 100 / Kawasan Danau Toba',
    kota: 'Samosir / Tobasa',
    provinsi: 'Sumatera Utara',
    pulau: 'Sumatera',
    area: 'Sumatera Utara',
    tipe: 'Danau & Alam Dataran Tinggi',
    estimasiBiayaLabel: 'Tiket masuk / akses wisata & jajan (~Rp 15.000 - Rp 80.000)',
    perkiraanMin: 15000,
    perkiraanMax: 80000,
    suasana: 'Hawa sejuk dan pemandangan danau luas yang membantu menjernihkan kepala',
    mapsQuery: 'Danau Toba Sumatera Utara',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Danau+Toba+Sumatera+Utara',
    langkahHealing: [
      'Luangkan 5 menit duduk tenang menikmati pemandangan luas tanpa tergesa.',
      'Lakukan grounding 5-4-3-2-1 untuk kembali fokus pada kondisi saat ini.',
      'Susun 1 rencana aksi kecil yang ringan untuk hari berikutnya.',
    ],
  },
  {
    id: 'pantai-losari-makassar-sulsel',
    nama: 'Anjungan Pantai Losari',
    kota: 'Makassar',
    provinsi: 'Sulawesi Selatan',
    pulau: 'Sulawesi',
    area: 'Makassar, Sulawesi Selatan',
    tipe: 'Ruang Terbuka Tepi Laut',
    estimasiBiayaLabel: 'Akses ruang publik & kuliner ringan (~Rp 0 - Rp 60.000)',
    perkiraanMin: 0,
    perkiraanMax: 60000,
    suasana: 'Angin laut sore yang menyegarkan untuk melepas penat setelah beraktivitas',
    mapsQuery: 'Pantai Losari Makassar Sulawesi Selatan',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Pantai+Losari+Makassar+Sulawesi+Selatan',
    langkahHealing: [
      'Cari spot duduk yang nyaman dan tarik napas perlahan selama 2 menit.',
      'Jalan kaki santai 10-15 menit untuk mengurai ketegangan tubuh.',
      'Refleksi singkat: pilih 1 hal yang ingin kamu lepaskan dulu dari pikiran hari ini.',
    ],
  },
  {
    id: 'bukit-bintang-yogyakarta',
    nama: 'Bukit Bintang Patuk',
    kota: 'Yogyakarta / Gunungkidul',
    provinsi: 'DI Yogyakarta',
    pulau: 'Jawa',
    area: 'Patuk, DI Yogyakarta',
    tipe: 'Perbukitan & Ruang Rehat Senja',
    estimasiBiayaLabel: 'Biaya masuk / parkir & minuman hangat (~Rp 15.000 - Rp 60.000)',
    perkiraanMin: 15000,
    perkiraanMax: 60000,
    suasana: 'Suasana santai di ketinggian yang cocok untuk menjeda pikiran dari rutinitas',
    mapsQuery: 'Bukit Bintang Yogyakarta',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Bukit+Bintang+Yogyakarta',
    langkahHealing: [
      'Duduk tenang sambil minum hangat dan beri jeda dari percakapan yang melelahkan.',
      'Lakukan pernapasan lambat selama 3 menit sebelum pulang.',
      'Catat 1 langkah kecil yang paling mudah kamu lakukan besok pagi.',
    ],
  },
  {
    id: 'taman-siring-kalimantan',
    nama: 'Taman Siring / Ruang Terbuka Hijau Kota',
    kota: 'Banjarmasin / Balikpapan',
    provinsi: 'Kalimantan Selatan / Kalimantan Timur',
    pulau: 'Kalimantan',
    area: 'Kalimantan (Indonesia)',
    tipe: 'Taman Kota & Tepi Sungai/Pesisir',
    estimasiBiayaLabel: 'Gratis / Biaya parkir & jajan ringan (~Rp 0 - Rp 50.000)',
    perkiraanMin: 0,
    perkiraanMax: 50000,
    suasana: 'Ruang terbuka santai untuk mengganti suasana dan menenangkan pikiran',
    mapsQuery: 'Taman Siring Banjarmasin Kalimantan Selatan',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Taman+Siring+Banjarmasin+Kalimantan+Selatan',
    langkahHealing: [
      'Grounding 2 menit dengan merasakan napas masuk dan keluar secara perlahan.',
      'Jalan santai ringan 15 menit sambil menenangkan ritme langkah.',
      'Tutup dengan 1 kalimat refleksi yang lebih ramah pada diri sendiri.',
    ],
  },
];

export function selectHealingRecommendations({ budget = 150000, queryText = '', region = 'Semua' }) {
  const q = (queryText || '').toLowerCase().trim();
  const numericBudget = Number(budget) || 150000;
  const selectedRegion = (region || 'Semua').toLowerCase();

  let pool = HEALING_PLACES;

  if (selectedRegion && selectedRegion !== 'semua') {
    const byRegion = HEALING_PLACES.filter((p) => {
      const hay = `${p.pulau} ${p.provinsi} ${p.kota}`.toLowerCase();
      return hay.includes(selectedRegion);
    });
    if (byRegion.length > 0) {
      pool = byRegion;
    }
  }

  if (q) {
    const tokens = q.split(/[^a-z0-9]+/).filter((t) => t.length >= 3);
    const matchedByQueryLoc = pool.filter((p) => {
      const locHay = `${p.kota} ${p.provinsi} ${p.pulau} ${p.area}`.toLowerCase();
      return tokens.some((tok) => locHay.includes(tok));
    });
    if (matchedByQueryLoc.length > 0) {
      pool = matchedByQueryLoc;
    }
  }

  let candidates = pool.filter((p) => p.perkiraanMin <= numericBudget);
  if (candidates.length === 0) {
    candidates = [...pool].sort((a, b) => a.perkiraanMin - b.perkiraanMin);
  }

  const scored = candidates.map((place) => {
    let score = 0;
    const hay = `${place.nama} ${place.tipe} ${place.suasana} ${place.area} ${place.kota} ${place.provinsi}`.toLowerCase();
    if (q.includes('pantai') && hay.includes('pantai')) score += 3;
    if ((q.includes('taman') || q.includes('hutan')) && (hay.includes('taman') || hay.includes('hutan'))) score += 3;
    if ((q.includes('danau') || q.includes('situ')) && hay.includes('danau')) score += 3;
    if ((q.includes('bukit') || q.includes('gunung') || q.includes('sejuk')) && (hay.includes('bukit') || hay.includes('sejuk'))) score += 3;
    if ((q.includes('murah') || q.includes('gratis') || q.includes('hemat')) && place.perkiraanMin === 0) score += 3;
    if (place.perkiraanMax <= numericBudget) score += 2;
    return { ...place, score };
  });

  scored.sort((a, b) => b.score - a.score || a.perkiraanMin - b.perkiraanMin);
  const topPlaces = scored.slice(0, 3);

  const steps = topPlaces[0]?.langkahHealing || [
    'Grounding 2 menit: tarik napas perlahan dan rasakan pijakan kaki.',
    'Lakukan aktivitas santai 15-20 menit sesuai batas budget yang nyaman.',
    'Catat 1 hal yang terasa lebih ringan setelah jeda.',
  ];

  return {
    budgetUsed: numericBudget,
    places: topPlaces,
    steps,
  };
}
