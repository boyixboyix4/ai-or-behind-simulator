import { useRef } from 'react';
import {
  LayoutDashboard,
  BookOpenCheck,
  Dumbbell,
  Languages,
  Network,
  Download,
  Upload,
  GraduationCap,
} from 'lucide-react';
import type { PortalNavTab } from './portalUtils';

export interface SidebarProps {
  activeTab: PortalNavTab;
  onSelectTab: (tab: PortalNavTab) => void;
  totalDecks: number;
  activeWrongCount: number;
  activeVocabCount: number;
  onExportBackup: () => void;
  onImportBackupFile: (file: File) => void;
}

const NAV_ITEMS: {
  id: PortalNavTab;
  label: string;
  sublabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  {
    id: 'overview',
    label: 'Tổng quan',
    sublabel: 'Bảng điều khiển & KPI',
    icon: LayoutDashboard,
  },
  {
    id: 'decks',
    label: 'Bài tập & thi',
    sublabel: 'Kho đề, Nạp JSON, Prompt',
    icon: BookOpenCheck,
  },
  {
    id: 'practice',
    label: 'Phòng luyện',
    sublabel: 'Trộn đề & Kho câu sai',
    icon: Dumbbell,
  },
  {
    id: 'vocab',
    label: 'Sổ từ vựng',
    sublabel: 'Từ mới & Flashcard',
    icon: Languages,
  },
  {
    id: 'syllabus',
    label: 'Khung 45 Mục tiêu',
    sublabel: 'Gen AI & ITS-307',
    icon: Network,
  },
];

export function Sidebar({
  activeTab,
  onSelectTab,
  totalDecks,
  activeWrongCount,
  activeVocabCount,
  onExportBackup,
  onImportBackupFile,
}: SidebarProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const renderBadge = (tabId: PortalNavTab, isActive: boolean) => {
    if (tabId === 'decks') {
      return (
        <span
          role="status"
          aria-label={`${totalDecks} bộ đề`}
          className={`qf-badge shrink-0 ${
            isActive
              ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant/60'
              : 'qf-badge-neutral'
          }`}
        >
          {totalDecks}
        </span>
      );
    }
    if (tabId === 'practice' && activeWrongCount > 0) {
      return (
        <span
          role="status"
          aria-label={`${activeWrongCount} câu sai cần ôn`}
          className={`qf-badge shrink-0 ${
            isActive
              ? 'bg-light-surface-container-lowest text-light-error border border-light-error/30'
              : 'qf-badge-error'
          }`}
        >
          {activeWrongCount}
        </span>
      );
    }
    if (tabId === 'vocab' && activeVocabCount > 0) {
      return (
        <span
          role="status"
          aria-label={`${activeVocabCount} từ chưa thuộc`}
          className={`qf-badge shrink-0 ${
            isActive
              ? 'bg-light-surface-container-lowest text-light-primary border border-light-primary-container/30'
              : 'qf-badge-primary'
          }`}
        >
          {activeVocabCount}
        </span>
      );
    }
    return null;
  };

  return (
    <>
      {/* Mobile & Tablet sticky top shell (< 1024px) */}
      <header className="lg:hidden w-full bg-light-surface-container-lowest border-b border-light-outline-variant px-3 sm:px-5 py-3 sticky top-0 z-30 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-qf bg-light-primary-container text-light-on-primary flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-bold text-light-on-surface leading-tight truncate">
                AI or Behind
              </div>
              <div className="flex items-center gap-1 text-[11px] font-medium leading-4 text-on-success-container whitespace-nowrap">
                <span
                  role="status"
                  aria-label="Đã lưu cục bộ"
                  className="qf-badge-dot bg-success shrink-0"
                />
                <span>Lưu cục bộ Offline</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onExportBackup}
              className="btn-outline px-2 sm:px-2.5 py-1.5 gap-1 text-label-md"
              title="Xuất toàn bộ đề, lịch sử thi, ghi chú và kho câu sai ra tệp JSON"
            >
              <Download className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
              <span>Sao lưu</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-outline px-2 sm:px-2.5 py-1.5 gap-1 text-label-md"
              title="Khôi phục dữ liệu từ tệp sao lưu JSON"
            >
              <Upload className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0" aria-hidden="true" />
              <span>Khôi phục</span>
            </button>
          </div>
        </div>

        <nav
          className="grid grid-cols-2 sm:grid-cols-5 gap-1.5"
          aria-label="Điều hướng di động"
        >
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const spanLastOnMobile =
              idx === NAV_ITEMS.length - 1 ? 'col-span-2 sm:col-span-1' : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`${spanLastOnMobile} flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-qf font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                  isActive
                    ? 'bg-light-secondary-container text-light-primary border border-light-primary-container/35'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-transparent hover:bg-light-surface-container hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Desktop persistent left sidebar (256px, full-height sticky, >= 1024px) */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant flex-col justify-between sticky top-0 h-screen">
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Header */}
          <div className="px-4 py-4 border-b border-light-outline-variant/80 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-qf bg-light-primary-container text-light-on-primary flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex flex-col">
              <span className="font-display text-title-md font-bold text-light-on-surface tracking-tight leading-tight truncate">
                AI or Behind
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant leading-snug truncate">
                Luyện thi Certiport &amp; GMetrix
              </span>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav
            className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-gutter-xs"
            aria-label="Điều hướng chính"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-qf text-left transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-inset ${
                    isActive
                      ? 'bg-light-secondary-container text-light-primary before:content-[""] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-light-primary-container'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 transition-colors duration-state-change ${
                      isActive
                        ? 'text-light-primary'
                        : 'text-light-outline group-hover:text-light-on-surface-variant'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`font-label text-label-lg leading-tight truncate ${
                          isActive
                            ? 'text-light-primary'
                            : 'text-light-on-surface'
                        }`}
                      >
                        {item.label}
                      </span>
                      {renderBadge(item.id, isActive)}
                    </div>
                    <div
                      className={`font-body text-label-sm leading-snug truncate mt-0.5 ${
                        isActive
                          ? 'text-light-on-secondary-container'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {item.sublabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer: Student Profile + Offline Status + Backup / Restore */}
        <div className="p-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-sm shrink-0 bg-light-surface-container-lowest">
          <div className="flex items-center gap-gutter-sm p-gutter-sm rounded-qf bg-light-surface-container-low border border-light-outline-variant/60">
            <div className="w-9 h-9 rounded-full bg-light-secondary-container text-light-primary font-label text-label-md flex items-center justify-center shrink-0">
              HV
            </div>
            <div className="min-w-0 flex-1 flex flex-col">
              <span className="font-label text-label-lg text-light-on-surface leading-tight truncate">
                Thí sinh AI or Behind
              </span>
              <span className="flex items-center gap-1.5 mt-0.5">
                <span
                  role="status"
                  aria-label="Đã lưu cục bộ"
                  className="qf-badge-dot bg-success shrink-0"
                />
                <span className="font-label text-label-sm text-on-success-container truncate">
                  Lưu cục bộ Offline
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <button
              type="button"
              onClick={onExportBackup}
              className="btn-outline btn-sm w-full"
              title="Xuất toàn bộ đề, lịch sử thi, ghi chú và kho câu sai ra tệp JSON"
            >
              <Download
                className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0"
                aria-hidden="true"
              />
              <span>Sao lưu</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-outline btn-sm w-full"
              title="Khôi phục dữ liệu từ tệp sao lưu JSON"
            >
              <Upload
                className="w-3.5 h-3.5 text-light-on-surface-variant shrink-0"
                aria-hidden="true"
              />
              <span>Khôi phục</span>
            </button>
          </div>
        </div>
      </aside>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onImportBackupFile(file);
            e.target.value = '';
          }
        }}
      />
    </>
  );
}
