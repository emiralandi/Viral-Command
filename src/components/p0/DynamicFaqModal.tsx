import React, { useState } from 'react';
import {
  HelpCircle,
  Search,
  Sparkles,
  BookOpen,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Plus,
  Send,
  Zap,
} from 'lucide-react';
import { DynamicFaqItem, APP_FEATURES_CATALOG } from '../../domain/userManagement';

interface DynamicFaqModalProps {
  isOpen: boolean;
  onClose: () => void;
  faqs: DynamicFaqItem[];
  onGenerateAiUpdate: (featureName: string, subfeatureName: string, description: string) => Promise<void>;
  isSuperAdmin: boolean;
}

export function DynamicFaqModal({
  isOpen,
  onClose,
  faqs,
  onGenerateAiUpdate,
  isSuperAdmin,
}: DynamicFaqModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(faqs[0]?.id || null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAddFaqForm, setShowAddFaqForm] = useState(false);
  const [selectedFeatureToSync, setSelectedFeatureToSync] = useState(APP_FEATURES_CATALOG[0].id);

  if (!isOpen) return null;

  const categories = ['ALL', ...Array.from(new Set(faqs.map((f) => f.category)))];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.category.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === 'ALL' || faq.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const handleSyncFeatureFaq = async () => {
    const feat = APP_FEATURES_CATALOG.find((f) => f.id === selectedFeatureToSync);
    if (!feat) return;

    setIsGenerating(true);
    try {
      const sub = feat.subfeatures[0];
      await onGenerateAiUpdate(feat.name, sub ? sub.name : 'Fitur Baru', feat.description);
      setShowAddFaqForm(false);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4.5 bg-indigo-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <BookOpen className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold">Panduan Interaktif &amp; Dynamic AI FAQ</h2>
                <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-400/20 text-emerald-300 rounded border border-emerald-400/30 flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" />
                  Auto-Updated by Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-xs text-indigo-200 mt-0.5">
                Dokumentasi sistem cerdas yang selalu tersinkronisasi otomatis saat ada pembaruan fitur.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-indigo-200 hover:text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            Tutup
          </button>
        </div>

        {/* Toolbar & Search */}
        <div className="px-6 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari panduan pertanyaan, misal: auto schedule offline, hak akses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {isSuperAdmin && (
            <button
              type="button"
              onClick={() => setShowAddFaqForm((prev) => !prev)}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-200" />
              Generate FAQ Fitur Baru (AI)
            </button>
          )}
        </div>

        {/* AI FAQ Generator Form (Super Admin) */}
        {showAddFaqForm && isSuperAdmin && (
          <div className="p-4 mx-6 my-3 bg-indigo-50/80 border border-indigo-200 rounded-xl space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                Pilih Fitur untuk Auto-Generate FAQ via AI
              </span>
              <button
                type="button"
                onClick={() => setShowAddFaqForm(false)}
                className="text-slate-500 hover:text-slate-800"
              >
                Tutup
              </button>
            </div>
            <p className="text-slate-600">
              Sistem akan membaca spesifikasi fitur terbaru dan merumuskan panduan tanya-jawab yang tepat dan ramah pengguna secara otomatis menggunakan Gemini AI.
            </p>
            <div className="flex items-center gap-2">
              <select
                value={selectedFeatureToSync}
                onChange={(e) => setSelectedFeatureToSync(e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs"
              >
                {APP_FEATURES_CATALOG.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.subfeatures.length} subfitur)
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleSyncFeatureFaq}
                className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Sedang Menganalisis...
                  </>
                ) : (
                  <>
                    <Zap className="w-3.5 h-3.5" />
                    Generate FAQ Sekarang
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Categories Bar */}
        <div className="px-6 py-2 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-md transition-colors whitespace-nowrap font-medium ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'ALL' ? 'Semua Kategori' : cat}
            </button>
          ))}
        </div>

        {/* FAQ Accordion List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <HelpCircle className="w-8 h-8 mx-auto text-slate-400 mb-2" />
              <p className="text-sm font-semibold">Tidak ada FAQ yang cocok</p>
              <p className="text-xs text-slate-400 mt-1">
                Coba gunakan kata kunci pencarian yang lain.
              </p>
            </div>
          ) : (
            filteredFaqs.map((faq) => {
              const isExpanded = expandedFaqId === faq.id;

              return (
                <div
                  key={faq.id}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden transition-all shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFaqId(isExpanded ? null : faq.id)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 rounded">
                          {faq.category}
                        </span>
                        {faq.isAiGenerated && (
                          <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-indigo-50 text-indigo-700 rounded border border-indigo-200 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            AI Synced
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                        {faq.question}
                      </h3>
                    </div>

                    <span className="text-slate-400 shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="px-5 pb-5 pt-1 text-xs text-slate-700 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                      <p className="whitespace-pre-line">{faq.answer}</p>
                      <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-600 font-mono">
                        <span>Status: Terverifikasi oleh Sistem</span>
                        <span>Diperbarui: {new Date(faq.updatedAt).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
