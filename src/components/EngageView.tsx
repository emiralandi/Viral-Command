import React, { useState } from 'react';
import {
  MessageSquare,
  Sparkles,
  AlertTriangle,
  Send,
  UserCheck,
  StickyNote,
  Building2,
  Mail,
  ShoppingBag,
  ShieldAlert,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { InboxMessageItem } from '../data/mockData';

interface EngageViewProps {
  messages: InboxMessageItem[];
  setMessages: React.Dispatch<React.SetStateAction<InboxMessageItem[]>>;
  activeWorkspaceName: string;
}

export function EngageView({
  messages,
  setMessages,
  activeWorkspaceName,
}: EngageViewProps) {
  const [selectedMsgId, setSelectedMsgId] = useState<string>(
    messages[0]?.id || 'msg-901'
  );
  const [filterMode, setFilterMode] = useState<'all' | 'urgent' | 'unreplied'>('all');
  const [replyText, setReplyText] = useState<string>('');
  const [noteInput, setNoteInput] = useState<string>('');
  const [isGeneratingAi, setIsGeneratingAi] = useState<boolean>(false);
  const [aiSmartReplies, setAiSmartReplies] = useState<
    Array<{ label: string; text: string }>
  >([
    {
      label: 'Empatik & Prioritas Eskalasi (SLA 15m)',
      text: 'Halo Kak Dimas, mohon maaf atas kendala tertahannya kurir ekspedisi. Kami sudah mengirimkan 5kg House Blend darurat via kurir instan dari Roastery Senopati agar tiba sore ini sebelum operasional kafe besok pagi!',
    },
    {
      label: 'Update Resi & Kompensasi B2B',
      text: 'Siap Kak Dimas! Tim logistik kami sudah berkoordinasi langsung dengan pihak ekspedisi untuk prioritas pengantaran #INV-88412 dan menambahkan kredit diskon 15% untuk faktur bulan depan.',
    },
  ]);

  const filteredMessages = messages.filter((m) => {
    if (filterMode === 'urgent') return m.sentiment === 'urgent' || m.priorityScore >= 85;
    if (filterMode === 'unreplied') return m.status !== 'replied';
    return true;
  });

  const activeMessage =
    messages.find((m) => m.id === selectedMsgId) ||
    filteredMessages[0] ||
    messages[0];

  const handleGenerateSmartReplies = async (msg: InboxMessageItem) => {
    setIsGeneratingAi(true);
    try {
      const response = await fetch('/api/ai/smart-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messageText: msg.messageText,
          senderName: msg.senderName,
          platform: msg.platform,
        }),
      });
      const data = await response.json();
      if (Array.isArray(data.replies) && data.replies.length > 0) {
        setAiSmartReplies(data.replies);
        setReplyText(data.replies[0].text);
      }
    } catch (_err) {
      // Fallback already populated
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeMessage) return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id
          ? {
              ...m,
              status: 'replied',
              conversationHistory: [
                ...m.conversationHistory,
                {
                  sender: 'agent',
                  authorName: m.assignedTo.split(' (')[0],
                  text: replyText.trim(),
                  timestamp: 'Baru saja',
                },
              ],
            }
          : m
      )
    );
    setReplyText('');
  };

  const handleAddInternalNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim() || !activeMessage) return;

    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id
          ? {
              ...m,
              internalNotes: [
                ...m.internalNotes,
                {
                  author: 'Anda (Lead Architect)',
                  text: noteInput.trim(),
                  createdAt: 'Baru saja',
                },
              ],
            }
          : m
      )
    );
    setNoteInput('');
  };

  const handleToggleCollisionSimulation = () => {
    if (!activeMessage) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id
          ? {
              ...m,
              activeViewingAgent: m.activeViewingAgent
                ? null
                : 'Nadia Putri (CRM Specialist)',
            }
          : m
      )
    );
  };

  const handleChangeAssignee = (newAssignee: string) => {
    if (!activeMessage) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === activeMessage.id ? { ...m, assignedTo: newAssignee } : m
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs text-slate-500">
            Pilar 3 · Kotak Masuk Terpadu (Unified Inbox) & Contact CRM · {activeWorkspaceName}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Aliran Interaksi Omnichannel, Triase Sentimen AI & Profil CRM
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="tablist"
            aria-label="Filter Kotak Masuk"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200"
          >
            <button
              role="tab"
              aria-selected={filterMode === 'all'}
              onClick={() => setFilterMode('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua Aliran ({messages.length})
            </button>
            <button
              role="tab"
              aria-selected={filterMode === 'urgent'}
              onClick={() => setFilterMode('urgent')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'urgent'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Prioritas Tinggi (Skor ≥ 85)
            </button>
            <button
              role="tab"
              aria-selected={filterMode === 'unreplied'}
              onClick={() => setFilterMode('unreplied')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filterMode === 'unreplied'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Belum Dibalas ({messages.filter((m) => m.status !== 'replied').length})
            </button>
          </div>
        </div>
      </div>

      {/* 3-Column Unified Inbox + Thread Conversation + Contact CRM Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Aggregated Omnichannel Stream (4 cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
          <div className="p-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Antrean Pesan Masuk ({filteredMessages.length})
            </h2>
            <span className="text-xs text-slate-500">Urutan: Skor Prioritas AI</span>
          </div>

          <div className="divide-y divide-slate-200">
            {filteredMessages.map((msg) => {
              const isSelected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => {
                    setSelectedMsgId(msg.id);
                    handleGenerateSmartReplies(msg);
                  }}
                  className={`w-full text-left p-4 transition-colors block ${
                    isSelected ? 'bg-indigo-50/50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                    <span className="font-medium text-slate-800">
                      {msg.platform} · {msg.channelType}
                    </span>
                    <span>{msg.receivedAt}</span>
                  </div>

                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm font-bold text-slate-900">{msg.senderName}</p>
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        msg.sentiment === 'urgent'
                          ? 'text-red-600'
                          : msg.sentiment === 'positive'
                          ? 'text-emerald-700'
                          : 'text-indigo-700'
                      }`}
                    >
                      Prioritas {msg.priorityScore}/100
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                    {msg.messageText}
                  </p>

                  <div className="flex items-center justify-between mt-2.5 text-[11px] text-slate-500">
                    <span>
                      Status:{' '}
                      <strong className="text-slate-700">
                        {msg.status === 'replied' ? 'Sudah Dibalas' : 'Menunggu Balasan'}
                      </strong>
                    </span>
                    {msg.activeViewingAgent && (
                      <span className="text-amber-700 font-medium">
                        Sedang dibuka agen lain
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Active Conversation, Collision Detection, Internal Notes & AI Smart Replies (5 cols) */}
        {activeMessage && (
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            {/* Thread Header & Team Assignment */}
            <div className="space-y-3 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-slate-500">
                  {activeMessage.platform} · {activeMessage.channelType} ·{' '}
                  {activeMessage.senderHandle}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  Percakapan dengan {activeMessage.senderName}
                </h2>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="assignee-select" className="text-xs text-slate-500">
                    Agen:
                  </label>
                  <select
                    id="assignee-select"
                    value={activeMessage.assignedTo}
                    onChange={(e) => handleChangeAssignee(e.target.value)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <option value="Raka Wijaya (Senior CS)">Raka Wijaya (Senior CS)</option>
                    <option value="Nadia Putri (CRM Specialist)">
                      Nadia Putri (CRM Specialist)
                    </option>
                    <option value="Bima Santoso (Account Exec)">
                      Bima Santoso (Account Exec)
                    </option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleToggleCollisionSimulation}
                  className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
                >
                  {activeMessage.activeViewingAgent
                    ? 'Matikan Simulasi Kolisi'
                    : 'Uji Deteksi Kolisi'}
                </button>
              </div>
            </div>

            {/* Real-Time Agent Collision Detection Warning */}
            {activeMessage.activeViewingAgent && (
              <div
                role="alert"
                className="p-3.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">
                      Peringatan Deteksi Kolisi (WebSocket Presence Lock Aktif)
                    </p>
                    <p className="text-amber-800 mt-0.5">
                      <strong>{activeMessage.activeViewingAgent}</strong> sedang melihat dan mengetik draf pada tiket ini. Koordinasikan melalui Catatan Internal agar tidak mengirim balasan ganda.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Conversation History */}
            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
              {activeMessage.conversationHistory.map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-lg border text-xs leading-relaxed ${
                    item.sender === 'agent'
                      ? 'bg-indigo-50/40 border-indigo-200 ml-6'
                      : 'bg-slate-50 border-slate-200 mr-6'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1 tabular-nums">
                    <span className="font-semibold text-slate-800">
                      {item.authorName}
                    </span>
                    <span>{item.timestamp}</span>
                  </div>
                  <p className="text-slate-800">{item.text}</p>
                </div>
              ))}
            </div>

            {/* Internal Team Notes Section */}
            <div className="p-3.5 rounded-lg bg-amber-50/40 border border-amber-200/80 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                  <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                  Catatan Internal Tim (Privat · Tidak Terlihat oleh Pelanggan)
                </span>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {activeMessage.internalNotes.length} catatan
                </span>
              </div>

              {activeMessage.internalNotes.map((note, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded bg-white border border-amber-200 text-xs text-slate-700"
                >
                  <span className="font-semibold text-slate-900">{note.author}</span> ·{' '}
                  <span className="text-slate-400 tabular-nums">{note.createdAt}</span>
                  <p className="mt-1">{note.text}</p>
                </div>
              ))}

              <form onSubmit={handleAddInternalNote} className="flex gap-2">
                <label htmlFor="internal-note-input" className="sr-only">
                  Tulis catatan internal tim
                </label>
                <input
                  id="internal-note-input"
                  type="text"
                  placeholder="Tambahkan catatan internal untuk rekan tim..."
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-amber-100 rounded-lg hover:bg-amber-200 transition-colors whitespace-nowrap"
                >
                  Simpan Catatan
                </button>
              </form>
            </div>

            {/* AI Smart Replies Panel */}
            <div className="space-y-2 pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-indigo-700 inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Draf Saran Balasan Pintar (AI Smart Replies)
                </span>
                <button
                  type="button"
                  onClick={() => handleGenerateSmartReplies(activeMessage)}
                  disabled={isGeneratingAi}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  {isGeneratingAi ? 'Menganalisis Konteks...' : 'Buat Balasan AI Baru'}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {aiSmartReplies.map((sr, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setReplyText(sr.text)}
                    className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 hover:border-indigo-400 text-left transition-colors"
                  >
                    <p className="text-[11px] font-semibold text-indigo-700">
                      Opsi {i + 1}: {sr.label} (Klik untuk gunakan)
                    </p>
                    <p className="text-xs text-slate-700 line-clamp-2 mt-0.5">
                      {sr.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Reply Composer */}
            <form onSubmit={handleSendReply} className="space-y-2.5 pt-2">
              <label htmlFor="inbox-reply-textarea" className="sr-only">
                Balasan ke {activeMessage.senderName}
              </label>
              <textarea
                id="inbox-reply-textarea"
                rows={3}
                placeholder={`Balas langsung ke ${activeMessage.senderName} via ${activeMessage.platform} API...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="w-full p-3 text-xs text-slate-900 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500">
                  Otomatis mencatat riwayat ke profil Contact CRM ({activeMessage.crmContact.crmId})
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                  Kirim Balasan Resmi
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Column 3: Unified Contact CRM Profile (3 cols) */}
        {activeMessage && (
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-5 space-y-5">
            <div className="pb-4 border-b border-slate-200">
              <p className="text-xs text-slate-500 font-mono">
                Profil Contact CRM · {activeMessage.crmContact.crmId}
              </p>
              <h3 className="text-base font-bold text-slate-900 mt-1">
                {activeMessage.crmContact.fullName}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {activeMessage.crmContact.company}
              </p>
              <p className="text-xs font-semibold text-indigo-700 mt-1.5">
                Segmen: {activeMessage.crmContact.tier}
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Lifetime Value (LTV)</span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {activeMessage.crmContact.lifetimeValueRp}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Total Transaksi</span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {activeMessage.crmContact.totalOrders} Pesanan
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Email Terverifikasi</span>
                <span className="font-mono text-slate-800 truncate max-w-[160px]">
                  {activeMessage.crmContact.email}
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Sentimen Saat Ini</span>
                <span
                  className={`font-semibold uppercase ${
                    activeMessage.sentiment === 'urgent'
                      ? 'text-red-600'
                      : activeMessage.sentiment === 'positive'
                      ? 'text-emerald-700'
                      : 'text-slate-800'
                  }`}
                >
                  {activeMessage.sentiment}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800">
                Identitas Lintas Platform Terikat
              </p>
              <ul className="space-y-1 text-xs text-slate-600">
                {activeMessage.crmContact.connectedHandles.map((h, i) => (
                  <li key={i} className="truncate">
                    · {h}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-200">
              <p className="text-xs font-semibold text-slate-800">Atribut & Tag CRM</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeMessage.crmContact.tags.join(' · ')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
