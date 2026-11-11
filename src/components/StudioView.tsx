import React, { useState } from 'react';
import {
  Sparkles,
  Layout,
  Globe,
  Copy,
  Check,
  CalendarPlus,
  Image as ImageIcon,
  Wand2,
} from 'lucide-react';
import { ScheduledPostItem } from '../data/mockData';
import { SupportedPlatform } from '../utils/schedulerEngine';

interface StudioViewProps {
  activeWorkspaceName: string;
  onScheduleFromStudio: (newPost: ScheduledPostItem) => void;
}

interface StockScenePreset {
  id: string;
  source: 'ViralCommand AI Creative Render' | 'Unsplash Curated' | 'Pexels Commercial';
  title: string;
  photographer: string;
  bgGradient: string;
  accentColor: string;
  headlineDefault: string;
  sublineDefault: string;
  category: string;
}

const VISUAL_PRESETS: StockScenePreset[] = [
  {
    id: 'preset-coffee-travertine',
    source: 'ViralCommand AI Creative Render',
    title: 'Cold Brew Matte Black on Travertine',
    photographer: 'AI Generative Studio · 8K Product Render',
    bgGradient: 'from-stone-900 via-neutral-800 to-amber-950',
    accentColor: '#F59E0B',
    headlineDefault: 'Panen Terbatas Flores Bajawa Honey Process',
    sublineDefault: 'Sangrai segar setiap pekan · Pengiriman langsung dari Roastery Senopati',
    category: 'Product Showcase',
  },
  {
    id: 'preset-unsplash-roastery',
    source: 'Unsplash Curated',
    title: 'Minimalist Espresso Bar Architecture',
    photographer: 'Unsplash Commercial Library · ID #UX-9941',
    bgGradient: 'from-slate-900 via-indigo-950 to-slate-900',
    accentColor: '#818CF8',
    headlineDefault: 'Standar Baru Kalibrasi Espresso Komersial B2B',
    sublineDefault: 'Hemat biaya bahan baku hingga 28% untuk jaringan kedai kopi & hotel',
    category: 'B2B Thought Leadership',
  },
  {
    id: 'preset-pexels-origin',
    source: 'Pexels Commercial',
    title: 'Highland Arabica Harvest Morning Mist',
    photographer: 'Pexels Curated Collection · ID #PX-4410',
    bgGradient: 'from-emerald-950 via-teal-900 to-slate-900',
    accentColor: '#34D399',
    headlineDefault: '100% Direct Trade Bersama Petani Kopi Nusantara',
    sublineDefault: 'Laporan Keberlanjutan Rantai Pasok 2026 · Transparansi Hulu ke Hilir',
    category: 'Sustainability Report',
  },
];

const SUPPORTED_LANGUAGES = [
  'Bahasa Indonesia',
  'English',
  '日本語 (Japanese)',
  'Español (Spanish)',
  'العربية (Arabic)',
  'Deutsch (German)',
  'Français (French)',
  '한국어 (Korean)',
  '中文 (Mandarin)',
  'Português (Portuguese)',
  'Nederlands (Dutch)',
  'हिन्दी (Hindi)',
];

export function StudioView({
  activeWorkspaceName,
  onScheduleFromStudio,
}: StudioViewProps) {
  const [selectedPreset, setSelectedPreset] = useState<StockScenePreset>(
    VISUAL_PRESETS[0]
  );
  const [aspectRatio, setAspectRatio] = useState<'1:1' | '16:9' | '4:5'>('1:1');
  const [layoutMode, setLayoutMode] = useState<'editorial-bottom' | 'center-statement' | 'split-badge'>('editorial-bottom');
  const [canvasHeadline, setCanvasHeadline] = useState<string>(
    VISUAL_PRESETS[0].headlineDefault
  );
  const [canvasSubline, setCanvasSubline] = useState<string>(
    VISUAL_PRESETS[0].sublineDefault
  );

  // Multilingual AI Copy Generator state
  const [topicPrompt, setTopicPrompt] = useState<string>(
    'Peluncuran biji kopi Single Origin Flores Bajawa dengan kemitraan petani langsung'
  );
  const [selectedLanguage, setSelectedLanguage] =
    useState<string>('Bahasa Indonesia');
  const [brandVoice, setBrandVoice] = useState<string>(
    'Otentik, Hangat & Edukatif'
  );
  const [isGeneratingCopy, setIsGeneratingCopy] = useState<boolean>(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [scheduledToast, setScheduledToast] = useState<string | null>(null);

  const [generatedOutput, setGeneratedOutput] = useState<{
    caption: string;
    thread: string[];
    hashtags: string[];
  }>({
    caption:
      'Setiap cangkir menyimpan cerita dari ketinggian 1.500 mdpl Flores Bajawa. Melalui proses honey-process alami dan kemitraan langsung bersama 85 keluarga petani, kami menghadirkan karakter floral melati serta manis gula aren yang bersih. Tersedia hari ini untuk pemesanan ritel maupun kemitraan B2B.',
    thread: [
      '1/3 Mengapa konsistensi sangrai menjadi kunci retensi pelanggan kedai kopi? Banyak kafe kehilangan 22% pelanggan berulang akibat profil rasa yang berubah-ubah.',
      '2/3 Di Nusantara Roasters, setiap batch Flores Bajawa dipantau dengan telemetri kurva suhu real-time dan diuji cupping sebelum dikirim.',
      '3/3 Dapatkan sampel kalibrasi B2B gratis minggu ini melalui tautan di profil kami. Karakter kopi apa yang paling disukai pelanggan Anda?',
    ],
    hashtags: [
      '#KopiNusantara',
      '#SpecialtyCoffeeID',
      '#FloresBajawa',
      '#DirectTradeCoffee',
      '#BisnisKafe',
      '#ManualBrewIndonesia',
    ],
  });

  const handleSelectPreset = (preset: StockScenePreset) => {
    setSelectedPreset(preset);
    setCanvasHeadline(preset.headlineDefault);
    setCanvasSubline(preset.sublineDefault);
  };

  const handleCycleAiLayout = () => {
    const modes: Array<'editorial-bottom' | 'center-statement' | 'split-badge'> = [
      'editorial-bottom',
      'center-statement',
      'split-badge',
    ];
    const nextIdx = (modes.indexOf(layoutMode) + 1) % modes.length;
    setLayoutMode(modes[nextIdx]);
  };

  const handleGenerateAiCopy = async () => {
    setIsGeneratingCopy(true);
    try {
      const response = await fetch('/api/ai/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topicPrompt,
          language: selectedLanguage,
          brandVoice,
          targetPlatforms: ['Instagram', 'LinkedIn', 'X/Twitter'],
        }),
      });
      const data = await response.json();
      if (data.caption && Array.isArray(data.thread)) {
        setGeneratedOutput({
          caption: data.caption,
          thread: data.thread,
          hashtags: data.hashtags || [],
        });
      }
    } catch (_err) {
      // Fallback already intact
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const handleCopy = (label: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedSection(label);
    setTimeout(() => setCopiedSection(null), 1800);
  };

  const handleSendToSchedule = () => {
    const newPost: ScheduledPostItem = {
      id: `studio-post-${Date.now()}`,
      dayOfMonth: 8,
      time: '19:00 WIB',
      title: canvasHeadline,
      content: `${generatedOutput.caption} ${generatedOutput.hashtags.join(' ')}`,
      platforms: ['Instagram', 'LinkedIn', 'X/Twitter'] as SupportedPlatform[],
      status: 'scheduled',
      evergreenCategory: selectedPreset.category,
      predictedEngagementRate: 6.8,
      aiBestTimeApplied: true,
    };
    onScheduleFromStudio(newPost);
    setScheduledToast(
      `Desain "${canvasHeadline}" beserta caption (${selectedLanguage}) berhasil dijadwalkan ke Kalender pada 8 Nov 2026 pukul 19:00 WIB.`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Pilar 4 · AI Creative Studio & Generator Teks 50+ Bahasa · {activeWorkspaceName}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Kanvas Desain Visual AI, Pustaka Stok & Copywriter Multibahasa
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCycleAiLayout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Layout className="w-3.5 h-3.5" />
            Saran Tata Letak AI ({layoutMode})
          </button>
          <button
            type="button"
            onClick={handleSendToSchedule}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Kirim ke Kalender Konten
          </button>
        </div>
      </div>

      {scheduledToast && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
          {scheduledToast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Interactive Visual Canvas Editor & Stock Library (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Kanvas Editor Desain & Saran Tata Letak AI
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sumber aktif: {selectedPreset.source} · {selectedPreset.photographer}
              </p>
            </div>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
              {(['1:1', '4:5', '16:9'] as const).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={`px-2.5 py-1 text-xs font-medium rounded transition-colors ${
                    aspectRatio === ratio
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          {/* Resilient High-Craft SVG/CSS Visual Canvas */}
          <div
            data-testid="creative-studio-canvas"
            className={`relative w-full rounded-xl overflow-hidden bg-gradient-to-br ${
              selectedPreset.bgGradient
            } text-white p-7 flex flex-col justify-between border border-slate-800 ${
              aspectRatio === '16:9'
                ? 'min-h-[270px]'
                : aspectRatio === '4:5'
                ? 'min-h-[400px]'
                : 'min-h-[340px]'
            }`}
          >
            {/* Architectural SVG Artwork Layer */}
            <svg
              className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
              viewBox="0 0 600 600"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                cx="460"
                cy="160"
                r="180"
                stroke={selectedPreset.accentColor}
                strokeWidth="2"
              />
              <circle
                cx="460"
                cy="160"
                r="110"
                stroke="white"
                strokeWidth="1"
                strokeDasharray="6 6"
              />
              <path
                d="M0 460 Q 240 340 600 490"
                stroke={selectedPreset.accentColor}
                strokeWidth="3"
              />
              <rect
                x="52"
                y="52"
                width="496"
                height="496"
                rx="16"
                stroke="white"
                strokeOpacity="0.2"
              />
            </svg>

            <div className="relative z-10 flex items-center justify-between text-xs tracking-wide text-white/80">
              <span className="font-semibold">{activeWorkspaceName}</span>
              <span className="font-mono">{selectedPreset.category}</span>
            </div>

            <div
              className={`relative z-10 my-auto py-6 ${
                layoutMode === 'center-statement'
                  ? 'text-center mx-auto max-w-md'
                  : layoutMode === 'split-badge'
                  ? 'pl-4 border-l border-white/30'
                  : 'max-w-lg'
              }`}
            >
              <p
                className="text-xs font-mono uppercase tracking-wider mb-2"
                style={{ color: selectedPreset.accentColor }}
              >
                {selectedPreset.source} · {aspectRatio} Format
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight text-white">
                {canvasHeadline}
              </h3>
              <p className="text-xs sm:text-sm text-white/80 mt-2.5 leading-relaxed">
                {canvasSubline}
              </p>
            </div>

            <div className="relative z-10 flex items-center justify-between text-[11px] text-white/70 pt-3 border-t border-white/15">
              <span>nusantararoasters.id</span>
              <span>Layout: {layoutMode}</span>
            </div>
          </div>

          {/* Canvas Text Overlay Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="canvas-headline-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Headline Kanvas Visual
              </label>
              <input
                id="canvas-headline-input"
                type="text"
                value={canvasHeadline}
                onChange={(e) => setCanvasHeadline(e.target.value)}
                className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label
                htmlFor="canvas-subline-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Sub-teks / Callout Merek
              </label>
              <input
                id="canvas-subline-input"
                type="text"
                value={canvasSubline}
                onChange={(e) => setCanvasSubline(e.target.value)}
                className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          {/* Integrated AI Visuals & Pexels/Unsplash Stock Selector */}
          <div className="pt-2 border-t border-slate-200 space-y-2.5">
            <p className="text-xs font-semibold text-slate-800">
              Pustaka Aset Visual Terpadu (AI Image Studio · Unsplash · Pexels)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {VISUAL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`p-3 rounded-lg border text-left transition-colors ${
                    selectedPreset.id === preset.id
                      ? 'border-indigo-600 bg-indigo-50/40'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-[11px] font-semibold text-indigo-700">
                    {preset.source}
                  </p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-1">
                    {preset.title}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                    {preset.category}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Caption, Thread & Hashtag Generator in 50+ Languages (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="pb-3 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900">
              Generator Caption, Utas (Threads) & Tagar AI (50+ Bahasa)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menyesuaikan nada bicara merek (Brand Voice) secara otomatis untuk berbagai bahasa dan algoritma platform.
            </p>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="studio-topic-input"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Topik Kampanye / Ringkasan Produk
              </label>
              <textarea
                id="studio-topic-input"
                rows={2}
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                className="w-full p-3 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="studio-language-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Bahasa Output (50+ Bahasa Didukung)
                </label>
                <select
                  id="studio-language-select"
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="studio-voice-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Profil Suara Merek (Brand Voice)
                </label>
                <select
                  id="studio-voice-select"
                  value={brandVoice}
                  onChange={(e) => setBrandVoice(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg"
                >
                  <option value="Otentik, Hangat & Edukatif">
                    Otentik, Hangat & Edukatif
                  </option>
                  <option value="Eksekutif B2B, Berbasis Data & Otoritatif">
                    Eksekutif B2B, Berbasis Data & Otoritatif
                  </option>
                  <option value="Energik, Gen-Z & Direct-Response">
                    Energik, Gen-Z & Direct-Response
                  </option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateAiCopy}
              disabled={isGeneratingCopy}
              className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2"
            >
              <Wand2 className="w-4 h-4" />
              {isGeneratingCopy
                ? `Menyusun Konten dalam ${selectedLanguage}...`
                : `Hasilkan Caption, Utas & Tagar (${selectedLanguage})`}
            </button>
          </div>

          {/* Generated Output Sections */}
          <div className="space-y-4 pt-3 border-t border-slate-200">
            {/* Primary Caption */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  1. Caption Utama (Instagram / LinkedIn / Facebook)
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy('caption', generatedOutput.caption)}
                  className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1"
                >
                  {copiedSection === 'caption' ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Salin
                    </>
                  )}
                </button>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {generatedOutput.caption}
              </p>
            </div>

            {/* Multi-post Thread */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  2. Utas Multi-Post (X/Twitter · Threads · Bluesky)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('thread', generatedOutput.thread.join('\n\n'))
                  }
                  className="text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1"
                >
                  {copiedSection === 'thread' ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" /> Salin Utas
                    </>
                  )}
                </button>
              </div>
              <div className="space-y-2">
                {generatedOutput.thread.map((t, idx) => (
                  <p
                    key={idx}
                    className="text-xs text-slate-700 bg-white p-2.5 rounded border border-slate-200 leading-relaxed"
                  >
                    {t}
                  </p>
                ))}
              </div>
            </div>

            {/* High-Intent Hashtags */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">
                  3. Rekomendasi Tagar Berkonversi Tinggi
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy('hashtags', generatedOutput.hashtags.join(' '))
                  }
                  className="text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  {copiedSection === 'hashtags' ? 'Tersalin' : 'Salin Tagar'}
                </button>
              </div>
              <p className="text-xs font-mono text-indigo-700">
                {generatedOutput.hashtags.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
