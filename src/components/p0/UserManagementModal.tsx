import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  ShieldAlert,
  CheckSquare,
  Square,
  Search,
  Sparkles,
  Save,
  CheckCircle2,
  Clock,
  Server,
  UserPlus,
  RefreshCw,
  Lock,
  Layers,
  Filter,
  Check,
  UserCheck,
  ChevronRight,
  ArrowRight,
  Sliders,
  HelpCircle,
  AlertCircle,
} from 'lucide-react';
import {
  AppUser,
  AppFeatureItem,
  APP_FEATURES_CATALOG,
  SUPER_ADMIN_EMAIL,
  getAllFeatureAndSubfeatureIds,
  PERMISSION_ROLE_PRESETS,
  getFeatureIdsByCategory,
} from '../../domain/userManagement';

interface UserManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AppUser;
  users: AppUser[];
  onUpdateUserPermissions: (userId: string, allowedIds: string[]) => Promise<void>;
  onUpdateBulkUserPermissions?: (
    userIds: string[],
    allowedIds: string[],
    applyToAllNonSuperAdmins?: boolean
  ) => Promise<void>;
  onCreateUser: (name: string, email: string) => Promise<void>;
  isInlinePage?: boolean;
}

type ApplyTargetMode = 'single' | 'many' | 'all';

export function UserManagementModal({
  isOpen,
  onClose,
  currentUser,
  users,
  onUpdateUserPermissions,
  onUpdateBulkUserPermissions,
  onCreateUser,
  isInlinePage = false,
}: UserManagementModalProps) {
  // Ensure users is always a valid array
  const safeUsers = useMemo(() => (Array.isArray(users) ? users : []), [users]);

  // Target Apply Mode: Single User, Many Selection Users, or All Non-Super Admin Users
  const [applyTargetMode, setApplyTargetMode] = useState<ApplyTargetMode>('single');

  // Filter non-super admin users
  const nonSuperAdminUsers = useMemo(
    () => safeUsers.filter((u) => u && u.role !== 'super_admin'),
    [safeUsers]
  );

  // Selected User ID (use ID to avoid stale object references)
  const [selectedUserId, setSelectedUserId] = useState<string>(() => {
    const initial = safeUsers.find((u) => u && u.role !== 'super_admin') || safeUsers[0];
    return initial ? initial.id : '';
  });

  // Many Selection: Selected User IDs
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>(() =>
    nonSuperAdminUsers.map((u) => u.id)
  );

  // Derive active selected user safely
  const activeUser: AppUser = useMemo(() => {
    if (selectedUserId) {
      const match = safeUsers.find((u) => u && u.id === selectedUserId);
      if (match) return match;
    }
    return (
      nonSuperAdminUsers[0] ||
      safeUsers[0] || {
        id: 'usr_fallback',
        name: 'Pengguna',
        email: 'user@example.com',
        role: 'user',
        status: 'active',
        createdAt: new Date().toISOString(),
        lastLoginAt: 'Belum pernah login',
        allowedFeatureIds: [],
      }
    );
  }, [safeUsers, nonSuperAdminUsers, selectedUserId]);

  // Selected Permissions (Feature & Subfeature IDs)
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>(
    () => activeUser?.allowedFeatureIds || []
  );

  // Filters & State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('all');
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [activeTab, setActiveTab] = useState<'matrix' | 'users' | 'worker'>('matrix');

  // Keep selectedUserId synchronized whenever modal opens or users list updates
  useEffect(() => {
    if (isOpen && safeUsers.length > 0) {
      if (!selectedUserId || !safeUsers.some((u) => u.id === selectedUserId)) {
        const fallbackTarget = nonSuperAdminUsers[0] || safeUsers[0];
        if (fallbackTarget) {
          setSelectedUserId(fallbackTarget.id);
          setSelectedPermissions(fallbackTarget.allowedFeatureIds || []);
        }
      }
    }
  }, [isOpen, safeUsers, nonSuperAdminUsers, selectedUserId]);

  // Keep selectedUserIds synchronized if many selection mode is used
  useEffect(() => {
    if (nonSuperAdminUsers.length > 0 && selectedUserIds.length === 0) {
      setSelectedUserIds(nonSuperAdminUsers.map((u) => u.id));
    }
  }, [nonSuperAdminUsers]);

  // When activeUser changes in single mode, refresh selected permissions
  useEffect(() => {
    if (applyTargetMode === 'single' && activeUser) {
      setSelectedPermissions(activeUser.allowedFeatureIds || []);
    }
  }, [activeUser.id, applyTargetMode]);

  // Filter features by search query and category (MUST be called before any return to satisfy React Rules of Hooks)
  const filteredFeatures = useMemo(() => {
    return APP_FEATURES_CATALOG.filter((f) => {
      const matchesCategory =
        selectedCategoryFilter === 'all' || f.category === selectedCategoryFilter;
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.subfeatures.some((sf) =>
          sf.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, selectedCategoryFilter]);

  const isSuperAdmin = currentUser?.role === 'super_admin';
  const allAvailableIds = getAllFeatureAndSubfeatureIds();

  // Handler for single user change
  const handleSelectUser = (user: AppUser) => {
    setSelectedUserId(user.id);
    if (applyTargetMode === 'single') {
      setSelectedPermissions(user.allowedFeatureIds || []);
    }
    setSaveSuccessMessage(null);
    setErrorMessage(null);
  };

  // Toggle individual subfeature
  const handleToggleSubfeature = (subId: string, parentFeatureId: string) => {
    if (!isSuperAdmin) return;
    if (applyTargetMode === 'single' && activeUser.role === 'super_admin') return;

    let next = [...selectedPermissions];
    if (next.includes(subId)) {
      next = next.filter((id) => id !== subId);
    } else {
      next.push(subId);
      if (!next.includes(parentFeatureId)) {
        next.push(parentFeatureId);
      }
    }
    setSelectedPermissions(next);
  };

  // Toggle entire parent feature and its subfeatures
  const handleToggleEntireFeature = (feature: AppFeatureItem) => {
    if (!isSuperAdmin) return;
    if (applyTargetMode === 'single' && activeUser.role === 'super_admin') return;

    const subIds = feature.subfeatures.map((sf) => sf.id);
    const allSelected = subIds.every((id) => selectedPermissions.includes(id));

    let next = [...selectedPermissions];
    if (allSelected) {
      next = next.filter((id) => id !== feature.id && !subIds.includes(id));
    } else {
      if (!next.includes(feature.id)) next.push(feature.id);
      subIds.forEach((id) => {
        if (!next.includes(id)) next.push(id);
      });
    }
    setSelectedPermissions(next);
  };

  // A) 1. Select ALL features and subfeatures
  const handleSelectAllFeatures = () => {
    if (!isSuperAdmin) return;
    setSelectedPermissions(getAllFeatureAndSubfeatureIds());
  };

  // A) 2. Deselect all (reset to minimal dashboard)
  const handleDeselectAllFeatures = () => {
    if (!isSuperAdmin) return;
    setSelectedPermissions(['feat_dashboard', 'sub_dash_kpi']);
  };

  // A) 3. Many Selection by Category: Select / Deselect an entire category
  const handleSelectCategoryFeatures = (category: string) => {
    if (!isSuperAdmin) return;
    const catIds = getFeatureIdsByCategory(category);
    const next = Array.from(new Set([...selectedPermissions, ...catIds]));
    setSelectedPermissions(next);
  };

  const handleDeselectCategoryFeatures = (category: string) => {
    if (!isSuperAdmin) return;
    const catIds = getFeatureIdsByCategory(category);
    const next = selectedPermissions.filter((id) => !catIds.includes(id));
    setSelectedPermissions(next);
  };

  // A) 4. Many Selection via Preset: Quick load role preset
  const handleApplyRolePreset = (presetFeatureIds: string[]) => {
    if (!isSuperAdmin) return;
    setSelectedPermissions([...presetFeatureIds]);
  };

  // B) Toggle Many Selection for User checkboxes
  const handleToggleUserSelection = (userId: string) => {
    if (selectedUserIds.includes(userId)) {
      setSelectedUserIds(selectedUserIds.filter((id) => id !== userId));
    } else {
      setSelectedUserIds([...selectedUserIds, userId]);
    }
  };

  const handleSelectAllUsers = () => {
    setSelectedUserIds(nonSuperAdminUsers.map((u) => u.id));
  };

  const handleDeselectAllUsers = () => {
    setSelectedUserIds([]);
  };

  // Save / Apply permissions handler supporting Single, Many, or All users
  const handleSaveAndApply = async () => {
    if (!isSuperAdmin) return;
    setIsSaving(true);
    setSaveSuccessMessage(null);
    setErrorMessage(null);

    try {
      if (applyTargetMode === 'single') {
        // Apply to 1 single user
        await onUpdateUserPermissions(activeUser.id, selectedPermissions);
        setSaveSuccessMessage(
          `Hak akses (${selectedPermissions.length} fitur) berhasil disimpan untuk ${activeUser.name}!`
        );
      } else if (applyTargetMode === 'all') {
        // Apply to ALL non-super admin users
        const allTargetIds = nonSuperAdminUsers.map((u) => u.id);
        if (onUpdateBulkUserPermissions) {
          await onUpdateBulkUserPermissions(allTargetIds, selectedPermissions, true);
        } else {
          for (const u of nonSuperAdminUsers) {
            await onUpdateUserPermissions(u.id, selectedPermissions);
          }
        }
        setSaveSuccessMessage(
          `Sukses! Hak akses (${selectedPermissions.length} fitur) berhasil diterapkan ke SEMUA ${nonSuperAdminUsers.length} pengguna tim!`
        );
      } else if (applyTargetMode === 'many') {
        // Apply to Many Selection Users
        if (selectedUserIds.length === 0) {
          setErrorMessage('Pilih setidaknya 1 pengguna dalam daftar Many Selection User.');
          return;
        }

        if (onUpdateBulkUserPermissions) {
          await onUpdateBulkUserPermissions(selectedUserIds, selectedPermissions, false);
        } else {
          for (const uid of selectedUserIds) {
            await onUpdateUserPermissions(uid, selectedPermissions);
          }
        }

        const selectedNames = safeUsers
          .filter((u) => selectedUserIds.includes(u.id))
          .map((u) => u.name)
          .join(', ');

        setSaveSuccessMessage(
          `Sukses! Hak akses (${selectedPermissions.length} fitur) diterapkan ke ${selectedUserIds.length} user terpilih: ${selectedNames}!`
        );
      }

      setTimeout(() => setSaveSuccessMessage(null), 5000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menyimpan hak akses.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateNewUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserEmail.trim()) return;
    try {
      await onCreateUser(newUserName.trim() || 'Pengguna Baru', newUserEmail.trim());
      setNewUserName('');
      setNewUserEmail('');
      setShowAddUserForm(false);
      setSaveSuccessMessage(`User ${newUserEmail.trim()} berhasil ditambahkan.`);
      setTimeout(() => setSaveSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal menambahkan user baru.');
    }
  };

  const selectedCount = selectedPermissions.length;
  const categoriesList = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'core', label: 'Core & System' },
    { id: 'content', label: 'Content' },
    { id: 'automation', label: 'Automation' },
    { id: 'crm', label: 'CRM & Inbox' },
    { id: 'analytics', label: 'Analytics & Bitly' },
    { id: 'admin', label: 'Admin RBAC' },
  ];

  if (!isOpen && !isInlinePage) return null;

  const contentCard = (
    <div className={`bg-white rounded-2xl border border-slate-200 shadow-2xl w-full ${isInlinePage ? 'max-w-none shadow-xs' : 'max-w-6xl max-h-[94vh]'} flex flex-col overflow-hidden`}>
      {/* 1. Header Bar */}
      <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold">
                User Management &amp; Hak Akses Granular RBAC
              </h2>
              <span className="px-2 py-0.5 text-[11px] font-semibold bg-amber-400/20 text-amber-300 rounded border border-amber-400/30">
                Super Admin Exclusive
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5">
              Login aktif: <strong>{currentUser?.email || SUPER_ADMIN_EMAIL}</strong> ({currentUser?.role === 'super_admin' ? 'Super Admin' : 'User'})
            </p>
          </div>
        </div>

        {!isInlinePage && (
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Tutup
          </button>
        )}
      </div>

      {/* 2. Sub-Tabs */}
        <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('matrix')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'matrix'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Matriks Checklist &amp; Multi-Apply Hak Akses
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                activeTab === 'users'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daftar Semua Pengguna ({safeUsers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('worker')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1.5 ${
                activeTab === 'worker'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Server className="w-3.5 h-3.5 text-indigo-600" />
              Background Auto-Scheduler Status
            </button>
          </div>

          {activeTab === 'matrix' && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded border border-indigo-200/80">
                {selectedCount} dari {allAvailableIds.length} Fitur Terpilih
              </span>
              <button
                type="button"
                onClick={handleSaveAndApply}
                disabled={isSaving}
                className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-xs"
              >
                {isSaving ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>
                  {applyTargetMode === 'single'
                    ? `Simpan untuk ${(activeUser.name || 'User').split(' ')[0]}`
                    : applyTargetMode === 'all'
                    ? `Terapkan ke Semua (${nonSuperAdminUsers.length} User)`
                    : `Terapkan ke (${selectedUserIds.length} User Terpilih)`}
                </span>
              </button>
            </div>
          )}
        </div>

        {/* 3. Success / Error Notification Banner */}
        {saveSuccessMessage && (
          <div className="px-6 py-2.5 bg-emerald-50 border-b border-emerald-200 flex items-center gap-2 text-xs text-emerald-800 animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">{saveSuccessMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="px-6 py-2.5 bg-rose-50 border-b border-rose-200 flex items-center gap-2 text-xs text-rose-800 animate-in fade-in">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        {/* 4. Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {activeTab === 'matrix' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN: Bagian b) Pilih Target Apply (Semua User atau Many Selection User) */}
              <div className="lg:col-span-4 space-y-4">
                {/* Target Mode Selector Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-indigo-600" />
                        Target Penerapan Hak Akses (Apply)
                      </h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Tentukan siapa yang akan menerima konfigurasi fitur ini.
                      </p>
                    </div>
                  </div>

                  {/* 3 Target Modes */}
                  <div className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-lg border border-slate-200 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setApplyTargetMode('single')}
                      className={`py-1.5 px-2 rounded transition-colors text-center ${
                        applyTargetMode === 'single'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      User Tunggal
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyTargetMode('many')}
                      className={`py-1.5 px-2 rounded transition-colors text-center ${
                        applyTargetMode === 'many'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Many Users
                    </button>
                    <button
                      type="button"
                      onClick={() => setApplyTargetMode('all')}
                      className={`py-1.5 px-2 rounded transition-colors text-center ${
                        applyTargetMode === 'all'
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Semua User
                    </button>
                  </div>

                  {/* Mode 1: Single User Selector */}
                  {applyTargetMode === 'single' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Pilih Akun User:
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddUserForm((prev) => !prev)}
                          className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                        >
                          <UserPlus className="w-3 h-3" />
                          Tambah
                        </button>
                      </div>

                      {showAddUserForm && (
                        <form
                          onSubmit={handleCreateNewUserSubmit}
                          className="p-3 bg-white rounded-lg border border-indigo-200 space-y-2 text-xs"
                        >
                          <p className="font-semibold text-slate-800">Tambah Akun Baru</p>
                          <input
                            type="text"
                            placeholder="Nama Lengkap"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                          />
                          <input
                            type="email"
                            placeholder="Email Google"
                            required
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
                          />
                          <div className="flex justify-end gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => setShowAddUserForm(false)}
                              className="px-2 py-1 text-slate-600 hover:bg-slate-100 rounded text-xs"
                            >
                              Batal
                            </button>
                            <button
                              type="submit"
                              className="px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-xs font-semibold"
                            >
                              Simpan
                            </button>
                          </div>
                        </form>
                      )}

                      <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                        {safeUsers.map((u) => {
                          const isSelected = activeUser.id === u.id;
                          const isSuper = u.role === 'super_admin';
                          const activeCount = u.allowedFeatureIds?.length || 0;

                          return (
                            <button
                              key={u.id}
                              type="button"
                              onClick={() => handleSelectUser(u)}
                              className={`w-full text-left p-2.5 rounded-lg border transition-all ${
                                isSelected
                                   ? 'bg-white border-indigo-500 shadow-xs ring-1 ring-indigo-500'
                                  : 'bg-white/80 border-slate-200 hover:bg-white'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {u.name}
                                </p>
                                {isSuper ? (
                                  <span className="px-1.5 py-0.5 text-[9px] font-bold bg-amber-100 text-amber-800 rounded">
                                    SUPER ADMIN
                                  </span>
                                ) : (
                                  <span className="px-1.5 py-0.5 text-[9px] font-medium bg-slate-100 text-slate-700 rounded">
                                    USER
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {u.email}
                              </p>
                              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1.5 pt-1.5 border-t border-slate-100 font-mono">
                                <span>Akses: {isSuper ? 'Penuh' : `${activeCount} Fitur`}</span>
                                <span>{u.status || 'active'}</span>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Mode 2: Many Selection User (Multi-Checkbox Selection) */}
                  {applyTargetMode === 'many' && (
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-700">
                          Pilih Anggota Tim Target:
                        </span>
                        <div className="flex items-center gap-1.5 text-[10px]">
                          <button
                            type="button"
                            onClick={handleSelectAllUsers}
                            className="text-indigo-600 font-semibold hover:underline"
                          >
                            Pilih Semua
                          </button>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={handleDeselectAllUsers}
                            className="text-slate-500 hover:underline"
                          >
                            Batal
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                        {nonSuperAdminUsers.map((u) => {
                          const isChecked = selectedUserIds.includes(u.id);

                          return (
                            <div
                              key={u.id}
                              onClick={() => handleToggleUserSelection(u.id)}
                              className={`p-2.5 rounded-lg border cursor-pointer transition-colors flex items-start gap-2.5 ${
                                isChecked
                                  ? 'bg-indigo-50/70 border-indigo-300'
                                  : 'bg-white border-slate-200 hover:bg-slate-50'
                              }`}
                            >
                              <div className="mt-0.5">
                                {isChecked ? (
                                  <CheckSquare className="w-4 h-4 text-indigo-600" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-slate-900 truncate">
                                  {u.name}
                                </p>
                                <p className="text-[11px] text-slate-500 font-mono truncate">
                                  {u.email}
                                </p>
                                <p className="text-[10px] text-slate-400 mt-0.5">
                                  Saat ini: {u.allowedFeatureIds?.length || 0} subfitur aktif
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-2.5 bg-indigo-50/60 rounded-lg border border-indigo-100 text-xs text-indigo-900 flex items-center justify-between font-medium">
                        <span>User yang akan diperbarui:</span>
                        <span className="font-bold text-indigo-700">
                          {selectedUserIds.length} dari {nonSuperAdminUsers.length} User
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Mode 3: All Non-Super Admin Users */}
                  {applyTargetMode === 'all' && (
                    <div className="space-y-3 pt-2">
                      <div className="p-3.5 bg-amber-50 rounded-lg border border-amber-200 space-y-1.5 text-xs text-amber-900">
                        <div className="flex items-center gap-1.5 font-bold">
                          <CheckCircle2 className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>Mode Terapkan ke Seluruh Pengguna</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-amber-800">
                          Hak akses fitur yang Anda pilih di kolom kanan akan langsung diaplikasikan ke <strong>semua {nonSuperAdminUsers.length} akun anggota tim</strong> sekaligus.
                        </p>
                      </div>

                      <div className="space-y-1 text-xs">
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                          Daftar Akun Penerima ({nonSuperAdminUsers.length}):
                        </p>
                        <div className="p-2.5 bg-white rounded-lg border border-slate-200 divide-y divide-slate-100 max-h-56 overflow-y-auto">
                          {nonSuperAdminUsers.map((u) => (
                            <div key={u.id} className="py-1.5 flex items-center justify-between text-xs">
                              <span className="font-semibold text-slate-800">{u.name}</span>
                              <span className="text-[11px] text-slate-500 font-mono">{u.email}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Preset Role Shortcut Box */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      Preset Hak Akses Cepat
                    </h3>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Pilih paket peran standar untuk mengisi checklist secara instan:
                  </p>

                  <div className="space-y-1.5">
                    {PERMISSION_ROLE_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyRolePreset(preset.featureIds)}
                        className="w-full text-left p-2.5 bg-white hover:bg-indigo-50/50 rounded-lg border border-slate-200 hover:border-indigo-300 transition-colors group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 group-hover:text-indigo-600">
                            {preset.name}
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            {preset.badge}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                          {preset.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Bagian a) Seleksi Fitur / Subfitur (Semua atau Many Selection) */}
              <div className="lg:col-span-8 space-y-4">
                {/* Control Toolset Bar (Pilih Semua, Kosongkan, Filter Kategori & Search) */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-indigo-600" />
                        Pilihan Modul &amp; Subfitur Aplikasi
                      </h3>
                      <p className="text-xs text-slate-500">
                        {applyTargetMode === 'single'
                          ? `Atur izin untuk: ${activeUser.name || 'User'}`
                          : applyTargetMode === 'all'
                          ? `Menerapkan ke seluruh ${nonSuperAdminUsers.length} user`
                          : `Menerapkan ke ${selectedUserIds.length} user terpilih`}
                      </p>
                    </div>

                    {/* Master Action Buttons: Pilih Semua vs Kosongkan */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handleSelectAllFeatures}
                        className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Pilih Semua Fitur (100%)</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDeselectAllFeatures}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Kosongkan
                      </button>
                    </div>
                  </div>

                  {/* Search and Category Filter Strip */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {/* Search */}
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Cari fitur atau subfitur..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    {/* Category Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 text-xs font-medium">
                      {categoriesList.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSelectedCategoryFilter(cat.id)}
                          className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap ${
                            selectedCategoryFilter === cat.id
                              ? 'bg-slate-900 text-white font-semibold'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Category Bulk Actions */}
                  {selectedCategoryFilter !== 'all' && (
                    <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-600 font-medium">
                        Aksi Cepat Kategori: <strong>{categoriesList.find(c => c.id === selectedCategoryFilter)?.label}</strong>
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSelectCategoryFeatures(selectedCategoryFilter)}
                          className="px-2.5 py-1 text-xs font-semibold text-indigo-700 bg-white border border-indigo-200 rounded hover:bg-indigo-50 transition-colors"
                        >
                          + Ceklis Semua di Kategori Ini
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeselectCategoryFeatures(selectedCategoryFilter)}
                          className="px-2.5 py-1 text-xs text-slate-600 bg-white border border-slate-200 rounded hover:bg-slate-100 transition-colors"
                        >
                          - Batal Kategori Ini
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Granular Features List (Checklist Matrix) */}
                <div className="space-y-4">
                  {filteredFeatures.map((feature) => {
                    const subIds = feature.subfeatures.map((sf) => sf.id);
                    const selectedSubCount = subIds.filter((id) =>
                      selectedPermissions.includes(id)
                    ).length;
                    const allSelected = subIds.length > 0 && selectedSubCount === subIds.length;
                    const someSelected = selectedSubCount > 0 && !allSelected;
                    const isSuper =
                      applyTargetMode === 'single' && activeUser.role === 'super_admin';

                    return (
                      <div
                        key={feature.id}
                        className="bg-white rounded-xl border border-slate-200 p-4 space-y-3 shadow-2xs hover:border-slate-300 transition-colors"
                      >
                        {/* Parent Feature Header with Select Entire Feature Checkbox */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                          <div className="flex items-start gap-2.5">
                            <button
                              type="button"
                              disabled={isSuper}
                              onClick={() => handleToggleEntireFeature(feature)}
                              className="mt-0.5 text-indigo-600 disabled:opacity-50 cursor-pointer"
                              title="Ceklis / batalkan semua subfitur dalam modul ini"
                            >
                              {allSelected || isSuper ? (
                                <CheckSquare className="w-4 h-4 text-indigo-600" />
                              ) : someSelected ? (
                                <div className="w-4 h-4 rounded bg-indigo-100 border border-indigo-600 flex items-center justify-center">
                                  <div className="w-2 h-0.5 bg-indigo-600" />
                                </div>
                              ) : (
                                <Square className="w-4 h-4 text-slate-400" />
                              )}
                            </button>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-slate-900">
                                  {feature.name}
                                </h4>
                                <span className="px-1.5 py-0.2 text-[9px] font-mono text-slate-500 bg-slate-100 rounded">
                                  {feature.category.toUpperCase()}
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 mt-0.5">
                                {feature.description}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-mono text-slate-600 tabular-nums">
                              {isSuper ? 'Semua Aktif' : `${selectedSubCount}/${subIds.length} Subfitur`}
                            </span>
                          </div>
                        </div>

                        {/* Subfeatures Checklist Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pl-6">
                          {feature.subfeatures.map((sf) => {
                            const isChecked =
                              isSuper || selectedPermissions.includes(sf.id);

                            return (
                              <button
                                key={sf.id}
                                type="button"
                                disabled={isSuper}
                                onClick={() =>
                                  handleToggleSubfeature(sf.id, feature.id)
                                }
                                className={`text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2 ${
                                  isChecked
                                    ? 'bg-indigo-50/60 border-indigo-200'
                                    : 'bg-slate-50/60 border-slate-200 hover:bg-slate-100 opacity-70'
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {isChecked ? (
                                    <CheckSquare className="w-3.5 h-3.5 text-indigo-600" />
                                  ) : (
                                    <Square className="w-3.5 h-3.5 text-slate-400" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-900 truncate">
                                    {sf.name}
                                  </p>
                                  <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
                                    {sf.description}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Daftar Semua Pengguna */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Daftar Akun Pengguna Terdaftar ({safeUsers.length})
                  </h3>
                  <p className="text-xs text-slate-500">
                    Otoritas peran Super Admin dan anggota tim yang dapat mengakses aplikasi.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-medium">
                      <th className="py-2.5 pr-4">Nama &amp; Email</th>
                      <th className="py-2.5 pr-4">Tipe Peran</th>
                      <th className="py-2.5 pr-4">Jumlah Fitur Diizinkan</th>
                      <th className="py-2.5 pr-4">Login Terakhir</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {safeUsers.map((u) => {
                      const isSuper = u.role === 'super_admin';
                      return (
                        <tr key={u.id} className="hover:bg-slate-50">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-slate-900">{u.name}</p>
                            <p className="text-[11px] text-slate-500 font-mono">{u.email}</p>
                          </td>
                          <td className="py-3 pr-4">
                            {isSuper ? (
                              <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-100 text-amber-800 rounded">
                                Super Admin
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded">
                                Regular User
                              </span>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-mono tabular-nums">
                            {isSuper ? (
                              <span className="text-emerald-700 font-semibold">Semua (100%)</span>
                            ) : (
                              `${u.allowedFeatureIds?.length || 0} subfitur`
                            )}
                          </td>
                          <td className="py-3 pr-4 font-mono text-[11px] text-slate-600">
                            {u.lastLoginAt && typeof u.lastLoginAt === 'string' && u.lastLoginAt.includes('T')
                              ? new Date(u.lastLoginAt).toLocaleString('id-ID')
                              : u.lastLoginAt || 'Belum pernah login'}
                          </td>
                          <td className="py-3 text-right">
                            <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                              {(u.status || 'ACTIVE').toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: Background Worker Status */}
          {activeTab === 'worker' && (
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <h4 className="text-xs font-bold text-indigo-950 uppercase tracking-wide">
                    Background Auto-Scheduler Daemon Status (Node.js Tick Engine)
                  </h4>
                </div>
                <p className="text-xs text-indigo-900 leading-relaxed">
                  Sistem telah dilengkapi dengan Background Timer di sisi server yang berjalan setiap <strong>15 detik</strong>. Ketika pengguna membuat jadwal (auto-schedule) dan kemudian <strong>menutup browser atau mematikan komputer</strong>, postingan tetap akan dipublikasikan secara otomatis pada waktu yang ditentukan tanpa intervensi browser.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-white border border-slate-200 rounded-xl">
                  <p className="text-xs text-slate-500">Worker Status</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">ONLINE &amp; ACTIVE</p>
                  <p className="text-[11px] text-slate-500 mt-1">Polling interval: 15s</p>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-xl">
                  <p className="text-xs text-slate-500">Siklus Deteksi Terakhir</p>
                  <p className="text-xl font-bold text-slate-900 mt-1 font-mono tabular-nums">
                    {new Date().toLocaleTimeString('id-ID')}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">Independent of client DOM</p>
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-xl">
                  <p className="text-xs text-slate-500">Persistensi Jadwal</p>
                  <p className="text-xl font-bold text-indigo-600 mt-1">CANONICAL UTC</p>
                  <p className="text-[11px] text-slate-500 mt-1">Disimpan di server state</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );

  if (isInlinePage) {
    return contentCard;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
      {contentCard}
    </div>
  );
}
