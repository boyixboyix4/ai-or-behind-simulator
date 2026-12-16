import type { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { Sidebar, type SidebarProps } from './Sidebar';

export interface PortalLayoutProps extends SidebarProps {
  breadcrumbLabel: string;
  children: ReactNode;
}

export function PortalLayout({
  activeTab,
  breadcrumbLabel,
  onSelectTab,
  totalDecks,
  activeWrongCount,
  activeVocabCount,
  onExportBackup,
  onImportBackupFile,
  children,
}: PortalLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface font-body">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        totalDecks={totalDecks}
        activeWrongCount={activeWrongCount}
        activeVocabCount={activeVocabCount}
        onExportBackup={onExportBackup}
        onImportBackupFile={onImportBackupFile}
      />

      <main className="flex-1 min-w-0 px-4 py-4 sm:px-6 sm:py-6">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <nav
              className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant"
              aria-label="Breadcrumb"
            >
              <button
                type="button"
                onClick={() => onSelectTab('overview')}
                className="font-body text-body-sm text-light-on-surface-variant hover:text-light-primary transition-colors duration-state-change ease-state-change cursor-pointer focus-visible:outline-none focus-visible:underline"
              >
                Trang chủ
              </button>
              <ChevronRight
                className="w-3.5 h-3.5 text-light-outline shrink-0"
                aria-hidden="true"
              />
              <span className="font-label text-body-sm font-semibold text-light-on-surface">
                {breadcrumbLabel}
              </span>
            </nav>
          </div>

          {children}
        </div>
      </main>
    </div>
  );
}
