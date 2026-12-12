import { useRef } from 'react';
import {
  LayoutDashboard,
  BookOpenCheck,
  Dumbbell,
  Languages,
  Network,
  Download,
  Upload,
  ShieldCheck,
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

  return (
    <>
      {/* Mobile compact sticky nav (< 768px) */}
      <header className="md:hidden w-full bg-white border border-slate-200 rounded-2xl shadow-2xs p-3 sticky top-2 z-30 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-bold text-slate-900 truncate">
                AI or Behind
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Certiport &amp; GMetrix
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onExportBackup}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Sao lưu</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 cursor-pointer inline-flex items-center gap-1"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Khôi phục</span>
            </button>
          </div>
        </div>
        <nav className="grid grid-cols-2 sm:grid-cols-5 gap-1.5" aria-label="Điều hướng di động">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Tablet & Desktop Floating Sidebar (>= 768px) */}
      <aside className="hidden md:flex md:w-64 lg:w-68 md:shrink-0 bg-white border border-slate-200 rounded-2xl shadow-2xs flex-col justify-between overflow-hidden md:sticky md:top-5 md:max-h-[calc(100vh-2.5rem)]">
      <div>
        {/* Brand Header */}
        <div className="px-5 py-5 border-b border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-slate-900 tracking-tight truncate">
              AI or Behind
            </div>
            <div className="text-xs text-slate-500 truncate">
              Luyện thi Certiport &amp; GMetrix
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1.5" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold leading-tight flex items-center justify-between gap-2">
                    <span className="truncate">{item.label}</span>
                    {item.id === 'decks' && (
                      <span
                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {totalDecks}
                      </span>
                    )}
                    {item.id === 'practice' && activeWrongCount > 0 && (
                      <span
                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                          isActive
                            ? 'bg-white text-rose-700'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {activeWrongCount}
                      </span>
                    )}
                    {item.id === 'vocab' && activeVocabCount > 0 && (
                      <span
                        className={`text-[11px] font-semibold px-1.5 py-0.5 rounded-full tabular-nums ${
                          isActive
                            ? 'bg-white text-indigo-700'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {activeVocabCount}
                      </span>
                    )}
                  </div>
                  <div
                    className={`text-[11px] truncate mt-0.5 ${
                      isActive ? 'text-blue-100' : 'text-slate-500'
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

      {/* Footer: Student card + Backup/Restore */}
      <div className="p-4 border-t border-slate-200 space-y-3 bg-slate-50/60">
        <div className="flex items-center gap-3 px-2 py-1.5 rounded-lg bg-white border border-slate-200">
          <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
            HV
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-slate-900 truncate">
              Thí sinh AI or Behind
            </div>
            <div className="text-[11px] text-emerald-700 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 shrink-0" />
              <span className="truncate">Lưu cục bộ Offline</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportBackup}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
            title="Xuất toàn bộ đề, lịch sử thi, ghi chú và kho câu sai ra tệp JSON"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Sao lưu</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer"
            title="Khôi phục dữ liệu từ tệp sao lưu JSON"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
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
