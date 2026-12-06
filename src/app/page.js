'use client';

import React, { useState, useEffect } from 'react';
import {
  PhoneCall,
  Activity,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  Circle,
  FileText,
  Printer,
  MessageSquareHeart,
  BarChart3,
  Clock,
  Send,
  MapPin,
  Wallet,
  Footprints,
  ExternalLink,
  Compass,
} from 'lucide-react';
import { selectHealingRecommendations } from '@/lib/healingCatalog';
import GamesTab from '@/components/games/GamesTab';

const MOOD_OPTIONS = [
  { label: 'Berat', face: 'sad', defaultStress: 8 },
  { label: 'Kurang baik', face: 'worried', defaultStress: 6 },
  { label: 'Biasa', face: 'neutral', defaultStress: 5 },
  { label: 'Baik', face: 'calm', defaultStress: 3 },
  { label: 'Senang', face: 'happy', defaultStress: 2 },
];

const CATEGORIES = ['Pendidikan', 'Kerja', 'Keluarga', 'Cinta', 'Diri Sendiri'];

const REGIONS = ['Semua', 'Jawa', 'Bali', 'Sumatera', 'Sulawesi', 'Kalimantan'];

function MoodIllustration({ mood, selected }) {
  const palettes = {
    sad: { face: '#dce4f7', cheek: '#e9b9c9', mouth: 'M20 39 Q28 31 36 39' },
    worried: { face: '#e2e4f6', cheek: '#edc2cf', mouth: 'M21 38 Q28 34 35 38' },
    neutral: { face: '#e9e3f3', cheek: '#e9c5d5', mouth: 'M21 37 H35' },
    calm: { face: '#deece9', cheek: '#edc6d5', mouth: 'M20 35 Q28 42 36 35' },
    happy: { face: '#f1e1ee', cheek: '#eab7ce', mouth: 'M19 34 Q28 45 37 34' },
  };
  const colors = palettes[mood];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      className={`mood-illustration ${selected ? 'mood-illustration--active' : ''}`}
    >
      <circle cx="28" cy="28" r="24" fill={colors.face} />
      <g className="mood-illustration__eyes" fill="#615b7d">
        <ellipse cx="20" cy="24" rx="2" ry="3" />
        <ellipse cx="36" cy="24" rx="2" ry="3" />
      </g>
      <circle cx="16" cy="32" r="3" fill={colors.cheek} opacity=".7" />
      <circle cx="40" cy="32" r="3" fill={colors.cheek} opacity=".7" />
      <path d={colors.mouth} fill="none" stroke="#766b91" strokeLinecap="round" strokeWidth="2.5" />
      {selected && <circle cx="45" cy="12" r="3" fill="#d9a8c9" />}
    </svg>
  );
}

export default function TemanBicaraDashboard() {
  const [activeTab, setActiveTab] = useState('analytics');

  const [selectedMood, setSelectedMood] = useState(MOOD_OPTIONS[0]);
  const [selectedCategory, setSelectedCategory] = useState('Pendidikan');
  const [triggerNote, setTriggerNote] = useState('');
  const [submittingCheckin, setSubmittingCheckin] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [crisisModal, setCrisisModal] = useState(false);

  const [analytics, setAnalytics] = useState({
    categoryCorrelation: [],
    recentLogs: [],
    actionPlans: [],
    earlyWarning: null,
  });
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      text: 'Hai, apa kabar hari ini? Kalau lagi ada yang bikin pikiran penuh atau pengin cerita apa aja, tulis aja di sini—aku dengerin kok.',
      guardrail: 'Aman (Non-Klinis) • Ruang Curhat Natural',
    },
  ]);

  const [healingBudget, setHealingBudget] = useState(50000);
  const [healingRegion, setHealingRegion] = useState('Semua');
  const [healingQuery, setHealingQuery] = useState('');
  const [healingPlan, setHealingPlan] = useState(() =>
    selectHealingRecommendations({ budget: 50000, queryText: '', region: 'Semua' })
  );

  const [reportData, setReportData] = useState(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [selectedClinic, setSelectedClinic] = useState('Unit Konseling Psikologi Kampus (Gratis / Mahasiswa)');
  const [consentSaved, setConsentSaved] = useState(false);

  async function loadDashboardData() {
    setLoadingAnalytics(true);
    try {
      const [anaRes, repRes] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/report'),
      ]);
      if (anaRes.ok) {
        const anaJson = await anaRes.json();
        setAnalytics(anaJson);
      }
      if (repRes.ok) {
        const repJson = await repRes.json();
        setReportData(repJson);
      }
    } catch (err) {
      console.error('Gagal memuat data:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  }

  useEffect(() => {
    loadDashboardData();
  }, []);

  useEffect(() => {
    setHealingPlan(
      selectHealingRecommendations({
        budget: healingBudget,
        queryText: healingQuery,
        region: healingRegion,
      })
    );
  }, [healingBudget, healingQuery, healingRegion]);

  async function handleCheckinSubmit(e) {
    e.preventDefault();
    setSubmittingCheckin(true);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emotion: selectedMood.label,
          stressLevel: selectedMood.defaultStress,
          kategori: selectedCategory,
          triggerNote,
        }),
      });
      const data = await res.json();
      if (data.crisis) {
        setCrisisModal(true);
      }
      setAiResult(data);
      setTriggerNote('');
      await loadDashboardData();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingCheckin(false);
    }
  }

  async function toggleActionPlan(id, currentStatus) {
    try {
      await fetch('/api/analytics', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, selesai: !currentStatus }),
      });
      await loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSendChat(e) {
    e.preventDefault();
    const textToSend = chatInput.trim();
    if (!textToSend || chatLoading) return;

    setChatInput('');
    setMessages((prev) => [...prev, { sender: 'user', text: textToSend }]);
    setChatLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(-8).map(({ sender, text }) => ({ sender, text })),
          kategori: selectedCategory,
        }),
      });
      const data = await res.json();
      if (data.crisis) {
        setCrisisModal(true);
      }
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: data.reply || data.error || 'Balasan diterima.',
          guardrail: data.guardrail || 'Aman (Non-Klinis)',
          latencyMs: data.latencyMs,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'ai',
          text: 'Maaf ya, koneksiku barusan agak tersendat. Coba kirim ulang ceritamu pelan-pelan, aku masih di sini buat dengerin kok.',
          guardrail: 'Fallback Lokal',
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  }

  async function handleSaveReferralConsent() {
    if (!consentChecked) return;
    try {
      const res = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consent: true,
          klinik: selectedClinic,
          ringkasan: `Rata-rata stres ${reportData?.metrics?.avg_stress || 0}/10 dari ${reportData?.metrics?.total_checkin || 0} sesi.`,
        }),
      });
      if (res.ok) {
        setConsentSaved(true);
        window.print();
      }
    } catch (err) {
      console.error(err);
    }
  }

  const completedPlans = analytics.actionPlans.filter((p) => p.selesai).length;

  return (
    <div className="min-h-screen bg-[#f7f5fb] pb-20">
      <header className="bg-gradient-to-r from-[#dce7f7] via-[#e7def4] to-[#f4dce8] text-[#4d4a70] shadow-sm no-print">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">YourDiary</h1>
              <span className="text-xs bg-white/70 border border-[#cbc7df] px-2.5 py-0.5 rounded-full text-[#656083]">
                Tools Terpisah • Indonesia • PWA
              </span>
            </div>
            <p className="text-xs text-[#77728f] mt-0.5">
              Ruang Curhat & Healing Planner dipisah agar tiap fitur lebih fokus
            </p>
          </div>

          <button
            onClick={() => setCrisisModal(true)}
            className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold px-4 py-2 rounded-full shadow transition"
          >
            <PhoneCall className="w-4 h-4" />
            Butuh Bantuan Darurat (119)
          </button>
        </div>

        <div className="max-w-6xl mx-auto px-4 flex flex-wrap gap-2 border-t border-white/60 pt-2">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition ${
              activeTab === 'analytics'
                ? 'bg-white/90 text-[#5f5a82] shadow-sm'
                : 'text-[#77728f] hover:text-[#4d4a70]'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analitik & Check-In
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition ${
              activeTab === 'chat'
                ? 'bg-white/90 text-[#5f5a82] shadow-sm'
                : 'text-[#77728f] hover:text-[#4d4a70]'
            }`}
          >
            <MessageSquareHeart className="w-4 h-4" />
            Ruang Curhat
          </button>

          <button
            onClick={() => setActiveTab('healing')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition ${
              activeTab === 'healing'
                ? 'bg-white/90 text-[#5f5a82] shadow-sm'
                : 'text-[#77728f] hover:text-[#4d4a70]'
            }`}
          >
            <Compass className="w-4 h-4" />
            Healing Planner (Maps & Budget)
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition ${
              activeTab === 'report'
                ? 'bg-white/90 text-[#5f5a82] shadow-sm'
                : 'text-[#77728f] hover:text-[#4d4a70]'
            }`}
          >
            <FileText className="w-4 h-4" />
            Doctor Readiness Report
          </button>

          <button
            onClick={() => setActiveTab('games')}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-t-lg transition ${
              activeTab === 'games'
                ? 'bg-white/90 text-[#5f5a82] shadow-sm'
                : 'text-[#77728f] hover:text-[#4d4a70]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Game Psikologi
          </button>
        </div>
      </header>

      {crisisModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border-t-4 border-rose-600">
            <h2 className="text-lg font-bold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Jalur Bantuan Darurat Segera
            </h2>
            <p className="text-sm text-[#7e7a98] mt-2 leading-relaxed">
              Aplikasi ini merupakan sistem pendamping refleksi mandiri dan tidak menggantikan penanganan medis darurat. Jika kamu berada dalam bahaya atau dorongan menyakiti diri, segera hubungi:
            </p>
            <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 mt-4 space-y-2 text-sm">
              <p className="font-semibold text-rose-900">• Kemenkes RI / Ambulans Darurat: 119 (ekstensi 8)</p>
              <p className="font-semibold text-rose-900">• Layanan Konseling SEJIWA: 119</p>
              <p className="text-rose-800">• IGD Rumah Sakit atau Psikolog Klinis terdekat</p>
            </div>
            <button
              onClick={() => setCrisisModal(false)}
              className="mt-5 w-full bg-[#77739f] hover:bg-[#69658f] text-white py-2.5 rounded-xl text-sm font-medium"
            >
              Saya Mengerti, Tutup
            </button>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 mt-6">
        {activeTab === 'games' && (
          <div className="max-w-3xl mx-auto">
            <GamesTab goTo={setActiveTab} />
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e1ef]">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#77749d]">
                  Input Sesi & Reframing AI
                </span>
                <h2 className="text-lg font-bold text-[#4d4a70] mt-1">
                  Bagaimana kondisimu saat ini?
                </h2>

                <form onSubmit={handleCheckinSubmit} className="mt-4 space-y-4">
                  <div className="grid grid-cols-5 gap-2">
                    {MOOD_OPTIONS.map((m) => (
                      <button
                        type="button"
                        key={m.label}
                        onClick={() => setSelectedMood(m)}
                        aria-pressed={selectedMood.label === m.label}
                        className={`p-2.5 rounded-xl border text-center transition ${
                          selectedMood.label === m.label
                            ? 'bg-[#fff7fb] border-[#8d88b2] ring-2 ring-[#aaa2c8]/20'
                            : 'bg-[#f8f7fc] border-[#e5e1ef] hover:bg-[#efedf7]'
                        }`}
                      >
                        <MoodIllustration mood={m.face} selected={selectedMood.label === m.label} />
                        <div className="text-[11px] font-medium text-[#686582] mt-1">
                          {m.label}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#686582] mb-1.5">
                      Kategori Konteks Utama
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {CATEGORIES.map((cat) => (
                        <button
                          type="button"
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                            selectedCategory === cat
                              ? 'bg-[#8580ad] text-white border-[#77739f]'
                              : 'bg-white text-[#7e7a98] border-[#d8d4e6] hover:bg-[#f8f7fc]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#686582] mb-1">
                      Cerita Pemicu Singkat (Diproses Structured JSON AI)
                    </label>
                    <textarea
                      rows={2}
                      value={triggerNote}
                      onChange={(e) => setTriggerNote(e.target.value)}
                      placeholder="Cth: Kewalahan menyusun bab pengujian skripsi dan bingung mulai dari mana..."
                      className="w-full rounded-xl border border-[#d8d4e6] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingCheckin}
                    className="w-full flex items-center justify-center gap-2 bg-[#8580ad] hover:bg-[#69658f] disabled:opacity-50 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    {submittingCheckin
                      ? 'Memproses Safety Gate & Reframe...'
                      : 'Simpan & Proses dengan AI'}
                  </button>
                </form>

                <div className="mt-5 rounded-xl bg-emerald-50/80 border border-emerald-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      AI Structured Guardrail Status
                    </span>
                    {aiResult?.latencyMs && (
                      <span className="text-[11px] text-emerald-700 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {aiResult.latencyMs} ms
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-emerald-800 mt-1">
                    Safety Gate: {aiResult?.guardrailStatus || 'Aman (Non-Klinis) • Siap Menerima Input'}
                  </p>
                  {aiResult?.reframe && (
                    <div className="mt-2.5 pt-2.5 border-t border-emerald-200/80 text-xs text-[#555272] space-y-1.5">
                      <p>
                        <strong>Reframe Kognitif:</strong> {aiResult.reframe}
                      </p>
                      <p className="text-[#4d4a70]">
                        <strong>Micro-Habit Baru Ditambahkan:</strong> {aiResult.microHabit}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              {analytics.earlyWarning?.active && (
                <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-amber-900">
                      Early Warning / Drift Detection Aktif
                    </h3>
                    <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                      {analytics.earlyWarning.message}
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e1ef]">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-base font-bold text-[#4d4a70] flex items-center gap-2">
                      <Activity className="w-4 h-4 text-[#77749d]" />
                      Analitik Korelasi Kategori vs. Intensitas Stres
                    </h3>
                    <p className="text-xs text-[#9692ad]">
                      Agregasi real-time dari tabel PostgreSQL <code className="bg-[#efedf7] px-1 rounded">mood_logs</code>
                    </p>
                  </div>
                  <span className="text-xs bg-[#efedf7] text-[#686582] px-2.5 py-1 rounded-md font-medium">
                    Skala 1–10
                  </span>
                </div>

                {loadingAnalytics ? (
                  <p className="text-sm text-[#9692ad]">Memuat analitik database...</p>
                ) : (
                  <div className="space-y-3">
                    {analytics.categoryCorrelation.map((item) => {
                      const pct = Math.min(100, Math.round((Number(item.avg_stress) / 10) * 100));
                      return (
                        <div key={item.kategori}>
                          <div className="flex justify-between text-xs font-medium mb-1">
                            <span className="text-[#555272]">
                              {item.kategori}{' '}
                              <span className="text-[#aaa7bd]">({item.total_logs} log)</span>
                            </span>
                            <span className="font-bold text-[#4d4a70]">{item.avg_stress} / 10</span>
                          </div>
                          <div className="w-full bg-[#efedf7] h-3 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                Number(item.avg_stress) >= 7 ? 'bg-amber-500' : 'bg-[#aaa2c8]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e1ef]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#4d4a70]">
                      Adaptive Action Plan (Micro-Habits)
                    </h3>
                    <p className="text-xs text-[#9692ad]">
                      Tugas menyesuaikan tingkat stres pengguna agar tetap realistis dijalankan
                    </p>
                  </div>
                  <span className="text-xs font-bold bg-[#fff7fb] text-[#77739f] px-3 py-1 rounded-full">
                    {completedPlans}/{analytics.actionPlans.length} Selesai
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {analytics.actionPlans.map((plan) => (
                    <button
                      key={plan.id}
                      onClick={() => toggleActionPlan(plan.id, plan.selesai)}
                      className="w-full py-3 flex items-start gap-3 text-left hover:bg-[#f8f7fc] px-2 rounded-lg transition"
                    >
                      {plan.selesai ? (
                        <CheckCircle2 className="w-5 h-5 text-[#77749d] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#aaa7bd] shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p
                          className={`text-sm ${
                            plan.selesai ? 'line-through text-[#aaa7bd]' : 'text-[#555272] font-medium'
                          }`}
                        >
                          {plan.tugas}
                        </p>
                        <span className="inline-block text-[11px] text-[#9692ad] mt-0.5">
                          {plan.hari} • Energi: {plan.kategori_energi}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-[#e5e1ef] overflow-hidden">
            <div className="p-4 bg-[#f8f7fc] border-b border-[#e5e1ef] flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-[#4d4a70]">
                  Ruang Curhat • Topik: {selectedCategory}
                </h2>
                <p className="text-xs text-[#9692ad]">
                  Teman ngobrol yang santai buat dengerin ceritamu tanpa bahasa kaku
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="text-xs border border-[#d8d4e6] rounded-lg px-2.5 py-1.5 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setActiveTab('healing')}
                  className="text-xs bg-[#fff7fb] hover:bg-[#fcecf4] text-[#4d4a70] border border-[#eedbe7] px-3 py-1.5 rounded-lg font-medium transition"
                >
                  Buka Healing Planner →
                </button>
              </div>
            </div>

            <div className="p-4 h-[27rem] overflow-y-auto space-y-4 bg-[#f8f7fc]/50">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.sender === 'user'
                        ? 'bg-[#8580ad] text-white'
                        : 'bg-white border border-[#e5e1ef] text-[#555272] shadow-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.guardrail && (
                    <span className="text-[10px] text-[#aaa7bd] mt-1 px-1">
                      {msg.guardrail} {msg.latencyMs ? `• ${msg.latencyMs}ms` : ''}
                    </span>
                  )}
                </div>
              ))}
              {chatLoading && (
                <p className="text-xs text-[#aaa7bd] italic">Teman Bicara lagi ngetik...</p>
              )}
            </div>

            <form onSubmit={handleSendChat} className="p-3 bg-white border-t border-[#e5e1ef] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ceritain aja apa yang lagi kamu rasain..."
                className="flex-1 border border-[#d8d4e6] rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-700"
              />
              <button
                type="submit"
                disabled={chatLoading}
                className="bg-[#8580ad] hover:bg-[#69658f] text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                Kirim
              </button>
            </form>
          </div>
        )}

        {activeTab === 'healing' && (
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e1ef]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ebe8f2] pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#77749d]">
                    Tools Terpisah • Healing Planner Indonesia
                  </span>
                  <h2 className="text-lg font-bold text-[#4d4a70] mt-0.5">
                    Rekomendasi Tempat Healing Seluruh Indonesia, Maps, Budget & Langkahnya
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="text-xs bg-[#efedf7] hover:bg-[#e4e1f0] text-[#686582] px-3 py-1.5 rounded-lg font-medium transition"
                >
                  ← Kembali ke Ruang Curhat
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <label className="block text-xs font-semibold text-[#686582] mb-1">
                    Wilayah / Pulau di Indonesia
                  </label>
                  <select
                    value={healingRegion}
                    onChange={(e) => setHealingRegion(e.target.value)}
                    className="w-full text-sm border border-[#d8d4e6] rounded-xl px-3 py-2 bg-white"
                  >
                    {REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg === 'Semua' ? 'Seluruh Indonesia (Semua Wilayah)' : reg}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686582] mb-1 flex items-center gap-1">
                    <Wallet className="w-3.5 h-3.5 text-[#77749d]" />
                    Kisaran Budget Maksimal
                  </label>
                  <select
                    value={healingBudget}
                    onChange={(e) => setHealingBudget(Number(e.target.value))}
                    className="w-full text-sm border border-[#d8d4e6] rounded-xl px-3 py-2 bg-white"
                  >
                    <option value={25000}>Rp 25.000</option>
                    <option value={50000}>Rp 50.000</option>
                    <option value={100000}>Rp 100.000</option>
                    <option value={150000}>Rp 150.000</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#686582] mb-1">
                    Cari Kota / Suasana (Opsional)
                  </label>
                  <input
                    type="text"
                    value={healingQuery}
                    onChange={(e) => setHealingQuery(e.target.value)}
                    placeholder="Cth: pantai, bali, bandung, danau, murah..."
                    className="w-full text-sm border border-[#d8d4e6] rounded-xl px-3 py-2 bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {healingPlan.places.map((place) => (
                <div
                  key={place.id}
                  className="bg-white border border-[#e5e1ef] rounded-2xl p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold bg-[#fff7fb] text-[#77739f] px-2.5 py-0.5 rounded-full">
                        {place.pulau}
                      </span>
                      <span className="text-[11px] text-[#aaa7bd]">{place.tipe}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#4d4a70] mt-2.5 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#77749d] shrink-0" />
                      {place.nama}
                    </h3>
                    <p className="text-xs text-[#9692ad] mt-0.5">
                      {place.kota}, {place.provinsi}
                    </p>
                    <p className="text-xs font-semibold text-[#77739f] mt-2.5">
                      {place.estimasiBiayaLabel}
                    </p>
                    <p className="text-xs text-[#7e7a98] mt-2 leading-relaxed">
                      {place.suasana}
                    </p>
                  </div>

                  <a
                    href={place.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center gap-1.5 bg-[#8580ad] hover:bg-[#69658f] text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                  >
                    Buka di Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-2xl p-6 shadow-sm border border-[#e5e1ef]">
              <h3 className="text-sm font-bold text-[#4d4a70] flex items-center gap-2 mb-3">
                <Footprints className="w-4 h-4 text-[#77749d]" />
                Langkah-Langkah Healing Bertahap
              </h3>
              <ol className="list-decimal list-inside text-sm text-[#686582] space-y-2">
                {healingPlan.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
              <p className="text-[11px] text-[#aaa7bd] mt-4">
                *Perkiraan biaya bersifat estimasi dan dapat berubah sewaktu-waktu; periksa tarif & jam buka terbaru sebelum berangkat.
              </p>
            </div>
          </div>
        )}

        {activeTab === 'report' && (
          <div className="max-w-4xl mx-auto bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-[#e5e1ef]">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5e1ef] pb-5">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#77749d]">
                  Doctor Readiness Report (Pra-Konsultasi)
                </span>
                <h2 className="text-xl font-bold text-[#4d4a70] mt-1">
                  Ringkasan Terstruktur Riwayat Emosi & Pemicu
                </h2>
                <p className="text-xs text-[#9692ad] mt-1">
                  Pengguna: {reportData?.user?.nama || 'Mahasiswa Uji Coba'} • Estimasi Budget Konseling: Rp{' '}
                  {(reportData?.user?.max_budget || 150000).toLocaleString('id-ID')}
                </p>
              </div>
              <span className="text-xs bg-[#efedf7] text-[#686582] px-3 py-1.5 rounded-lg font-medium">
                Non-Diagnostic Summary
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="bg-[#f8f7fc] border border-[#e5e1ef] rounded-xl p-4">
                <p className="text-xs text-[#9692ad]">Total Log Tercatat</p>
                <p className="text-2xl font-bold text-[#4d4a70] mt-1">
                  {reportData?.metrics?.total_checkin || 0} Sesi
                </p>
              </div>
              <div className="bg-[#f8f7fc] border border-[#e5e1ef] rounded-xl p-4">
                <p className="text-xs text-[#9692ad]">Rata-Rata Skor Stres</p>
                <p className="text-2xl font-bold text-[#4d4a70] mt-1">
                  {reportData?.metrics?.avg_stress || 0} / 10
                </p>
              </div>
              <div className="bg-[#f8f7fc] border border-[#e5e1ef] rounded-xl p-4">
                <p className="text-xs text-[#9692ad]">Pemicu Tertinggi</p>
                <p className="text-lg font-bold text-amber-700 mt-1">
                  {reportData?.topTriggers?.[0]?.kategori || 'Pendidikan'}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-[#4d4a70] mb-3">
                Catatan Pemicu & Reframing Terbaru (PostgreSQL Logs)
              </h3>
              <div className="space-y-2.5">
                {reportData?.recentObservations?.map((obs, i) => (
                  <div key={i} className="p-3.5 rounded-xl border border-[#e5e1ef] bg-[#f8f7fc]/70 text-xs space-y-1">
                    <div className="flex justify-between font-semibold text-[#555272]">
                      <span>
                        [{obs.kategori}] Suasana Hati: {obs.primary_emotion}
                      </span>
                      <span className="text-[#77739f]">Skor Stres: {obs.stress_level}/10</span>
                    </div>
                    <p className="text-[#7e7a98]">Pemicu: {obs.trigger_note}</p>
                    <p className="text-[#686582]">Reframe AI: {obs.ai_reframe}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-[#e5e1ef] space-y-4 no-print">
              <div>
                <label className="block text-xs font-bold text-[#555272] mb-1.5">
                  Pilih Opsi Rujukan Profesional Sesuai Budget
                </label>
                <select
                  value={selectedClinic}
                  onChange={(e) => setSelectedClinic(e.target.value)}
                  className="w-full border border-[#d8d4e6] rounded-xl p-2.5 text-sm bg-white"
                >
                  <option>Unit Konseling Psikologi Kampus (Gratis / Mahasiswa)</option>
                  <option>Layanan Psikolog Puskesmas Kecamatan (BPJS / Terjangkau)</option>
                  <option>Telekonseling Psikolog Klinis (Mulai Rp 100.000 - Rp 150.000)</option>
                </select>
              </div>

              <label className="flex items-start gap-3 p-4 rounded-xl bg-[#fff7fb]/70 border border-[#eedbe7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-indigo-800"
                />
                <span className="text-xs text-[#686582] leading-relaxed">
                  <strong>Explicit Informed Consent:</strong> Saya memahami bahwa laporan ini adalah ringkasan refleksi mandiri (bukan diagnosis medis) dan menyetujui pencatatan rujukan ke database untuk dibawa saat konsultasi profesional.
                </span>
              </label>

              <button
                onClick={handleSaveReferralConsent}
                disabled={!consentChecked}
                className="w-full flex items-center justify-center gap-2 bg-[#8580ad] hover:bg-[#69658f] disabled:opacity-40 text-white font-semibold py-3 px-4 rounded-xl text-sm transition"
              >
                <Printer className="w-4 h-4" />
                Simpan Consent & Ekspor Laporan Pra-Konsultasi (PDF)
              </button>

              {consentSaved && (
                <p className="text-xs text-emerald-700 text-center font-medium">
                  Persetujuan rujukan tersimpan ke tabel referrals. Pilih "Save as PDF" pada jendela cetak browser.
                </p>
              )}
            </div>

            <p className="text-[11px] text-[#aaa7bd] mt-6 italic">
              {reportData?.disclaimer}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
