import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  FileText,
  Calendar,
  Share2,
  Link2,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AppUser } from '../../domain/userManagement';

export type P0NavTab =
  | 'dashboard'
  | 'content'
  | 'calendar'
  | 'accounts'
  | 'viral_links'
  | 'users'
  | 'settings';

interface NavItemConfig {
  id: P0NavTab;
  label: string;
  shortLabel?: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number | null;
  badgeVariant?: 'danger' | 'indigo' | 'amber';
  requiresSuperAdmin?: boolean;
  hint?: string;
}

interface P0NavigationSliderProps {
  activeTab: P0NavTab;
  onSelectTab: (tab: P0NavTab) => void;
  currentUser: AppUser;
  failedTargetsCount: number;
}

export const P0NavigationSlider: React.FC<P0NavigationSliderProps> = ({
  activeTab,
  onSelectTab,
  currentUser,
  failedTargetsCount,
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);

  // Tab definitions
  const navItems: NavItemConfig[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      shortLabel: 'Dashboard',
      icon: LayoutDashboard,
      hint: 'Ringkasan metrik & engagement',
    },
    {
      id: 'content',
      label: 'Content',
      shortLabel: 'Content',
      icon: FileText,
      hint: 'Buat & jadwalkan postingan',
    },
    {
      id: 'calendar',
      label: 'Calendar & History',
      shortLabel: 'Calendar',
      icon: Calendar,
      badge: failedTargetsCount > 0 ? failedTargetsCount : null,
      badgeVariant: 'danger',
      hint: 'Jadwal & histori eksekusi multi-channel',
    },
    {
      id: 'accounts',
      label: 'Social Accounts & Media',
      shortLabel: 'Accounts & Media',
      icon: Share2,
      hint: 'Kelola akun sosial & perpustakaan media',
    },
    {
      id: 'viral_links',
      label: 'ViralLinks (Bitly)',
      shortLabel: 'ViralLinks',
      icon: Link2,
      badge: 'Bitly',
      badgeVariant: 'indigo',
      hint: 'Pelacakan klik, link shortener & ranking user',
    },
    ...(currentUser.role === 'super_admin'
      ? [
          {
            id: 'users' as P0NavTab,
            label: 'Hak Akses User',
            shortLabel: 'Hak Akses',
            icon: Users,
            badge: 'Admin',
            badgeVariant: 'amber' as const,
            requiresSuperAdmin: true,
            hint: 'Kelola izin akses fitur & subfitur user',
          },
        ]
      : []),
    {
      id: 'settings',
      label: 'Settings & Roadmap',
      shortLabel: 'Settings',
      icon: Settings,
      hint: 'Audit log & konfigurasi sistem',
    },
  ];

  // Check scroll position and boundaries
  const updateScrollButtons = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 6);
    // Allow small epsilon tolerance
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 6);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    updateScrollButtons();
    const handleScroll = () => updateScrollButtons();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => {
      updateScrollButtons();
    });
    resizeObserver.observe(el);

    window.addEventListener('resize', updateScrollButtons);

    return () => {
      el.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [updateScrollButtons, navItems.length]);

  // Auto-scroll active item into view smoothly on activeTab change
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const activeButton = el.querySelector<HTMLButtonElement>(`[data-tab-id="${activeTab}"]`);
    if (activeButton) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [activeTab]);

  const slide = (direction: 'left' | 'right') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(el.clientWidth * 0.6, 220);
    el.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  // Drag to scroll handlers for desktop mouse drag & trackpad comfort
  const handleMouseDown = (e: React.MouseEvent) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    setIsDragging(true);
    setStartX(e.pageX - el.offsetLeft);
    setScrollLeftPos(el.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startX) * 1.5;
    el.scrollLeft = scrollLeftPos - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
  };

  return (
    <div className="w-full max-w-full overflow-hidden bg-slate-50/90 backdrop-blur-md border-t border-slate-200/80">
      <div className="w-full relative px-2 sm:px-4 py-1.5 flex items-center">
        {/* Left Slider Arrow Button */}
        {canScrollLeft && (
          <div className="absolute left-1 sm:left-2 z-20 flex items-center">
            <button
              type="button"
              onClick={() => slide('left')}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-md border border-slate-200 text-slate-700 hover:text-indigo-600 hover:bg-slate-50 flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Geser menu ke kiri"
              title="Geser menu ke kiri"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Left gradient fade indicator */}
        {canScrollLeft && (
          <div
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-r from-slate-50 via-slate-50/80 to-transparent z-10"
            aria-hidden="true"
          />
        )}

        {/* Dynamic Nav Slider Track */}
        <nav
          ref={scrollContainerRef}
          aria-label="Navigasi Utama ViralCommand"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className={`w-full max-w-full flex items-center gap-1.5 sm:gap-2 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden touch-pan-x py-1 px-1 transition-colors ${
            isDragging ? 'cursor-grabbing select-none' : 'cursor-default'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                data-tab-id={item.id}
                onClick={() => onSelectTab(item.id)}
                title={item.hint || item.label}
                className={`group relative flex items-center justify-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all whitespace-nowrap shrink-0 flex-1 min-w-[130px] sm:min-w-[150px] max-w-none ${
                  isActive
                    ? 'bg-white text-indigo-700 shadow-sm border border-indigo-200 font-semibold ring-1 ring-indigo-500/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/70 border border-transparent hover:border-slate-200/60'
                }`}
              >
                {/* Active Indicator Underline Bar */}
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-3 right-3 h-0.5 bg-indigo-600 rounded-full"
                    aria-hidden="true"
                  />
                )}

                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-indigo-600'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />

                <span className="truncate">{item.label}</span>

                {/* Badge if present */}
                {item.badge !== undefined && item.badge !== null && (
                  <span
                    className={`ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full shrink-0 transition-colors ${
                      item.badgeVariant === 'danger'
                        ? 'bg-rose-100 text-rose-700 animate-pulse'
                        : item.badgeVariant === 'amber'
                        ? isActive
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-amber-100 text-amber-800'
                        : isActive
                        ? 'bg-indigo-100 text-indigo-700 font-bold'
                        : 'bg-slate-200/70 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right gradient fade indicator */}
        {canScrollRight && (
          <div
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 sm:w-12 bg-gradient-to-l from-slate-50 via-slate-50/80 to-transparent z-10"
            aria-hidden="true"
          />
        )}

        {/* Right Slider Arrow Button */}
        {canScrollRight && (
          <div className="absolute right-1 sm:right-2 z-20 flex items-center">
            <button
              type="button"
              onClick={() => slide('right')}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white shadow-md border border-slate-200 text-slate-700 hover:text-indigo-600 hover:bg-slate-50 flex items-center justify-center transition-all hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label="Geser menu ke kanan"
              title="Geser menu ke kanan"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
