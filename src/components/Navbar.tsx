import React from 'react';
import {
  BookOpen,
  ClipboardPaste,
  History,
  RotateCcw,
  Sun,
  Moon,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { PWAInstallButton } from './PWAInstallButton';

export type WorkspaceTab = 'calculator' | 'matrix' | 'policy_table';

interface NavbarProps {
  activeTab: WorkspaceTab;
  onChangeTab: (tab: WorkspaceTab) => void;
  onOpenInvoicePaste: () => void;
  onOpenPolicy: () => void;
  onOpenHistory: () => void;
  onReset: () => void;
  historyCount: number;
}

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'calculator', label: 'Tính Giá' },
  { id: 'matrix', label: 'Mốc Ngày' },
  { id: 'policy_table', label: 'Bảng Phí' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onChangeTab,
  onOpenInvoicePaste,
  onOpenPolicy,
  onOpenHistory,
  onReset,
  historyCount,
}) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <header
      id="app-header"
      className="sticky top-0 z-40 bg-white dark:bg-[#111824] border-b border-[#E2E8F0] dark:border-[#263244] transition-colors duration-120"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-5 h-14 flex items-center justify-between gap-3">
        {/* Brand + App Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <img
            src="/pwa-192x192.png"
            alt="Logo Định Giá Nhập Trả"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-lg object-cover shrink-0 shadow-xs"
          />
          <div className="flex items-baseline gap-2.5 min-w-0">
            <h1 className="font-headline text-base sm:text-[17px] font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9] truncate whitespace-nowrap">
              Định Giá Nhập Trả
            </h1>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8] hidden xl:inline whitespace-nowrap">
              CellphoneS POS
            </span>
          </div>
        </div>

        {/* Desktop 3 Main Tabs */}
        <div
          role="tablist"
          aria-label="Chế độ làm việc"
          className="hidden md:inline-flex items-center p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] gap-1 shrink-0"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-8 px-3.5 py-1 rounded-md text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Global Utility Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <PWAInstallButton />

          <button
            id="btn-open-invoice-paste"
            type="button"
            onClick={onOpenInvoicePaste}
            title="Dán nhanh hóa đơn POS"
            className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2 sm:px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ClipboardPaste className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
            <span className="hidden lg:inline text-[13px] font-semibold">Dán nhanh</span>
          </button>

          <button
            id="btn-open-policy"
            type="button"
            onClick={onOpenPolicy}
            title="Tra cứu quy chế"
            className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2 sm:px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <BookOpen className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
            <span className="hidden sm:inline text-[13px] font-semibold">Quy chế</span>
          </button>

          <button
            id="btn-open-history"
            type="button"
            onClick={onOpenHistory}
            title="Lịch sử định giá"
            className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2 sm:px-3 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
          >
            <History className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] shrink-0" />
            <span className="hidden sm:inline text-[13px] font-semibold">Lịch sử</span>
            {historyCount > 0 && (
              <span className="font-mono text-xs tabular-nums font-semibold px-1.5 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#94A3B8]">
                {historyCount}
              </span>
            )}
          </button>

          <button
            id="btn-reset-form"
            type="button"
            onClick={onReset}
            title="Đặt lại mặc định"
            aria-label="Đặt lại mặc định"
            className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors duration-120 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            id="btn-toggle-theme"
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Chuyển sang giao diện Sáng' : 'Chuyển sang giao diện Tối'}
            title={isDark ? 'Chuyển giao diện Sáng' : 'Chuyển giao diện Tối'}
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors duration-120 cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile 3-Tab Strip */}
      <div className="md:hidden px-4 pb-2.5">
        <div
          role="tablist"
          aria-label="Chế độ xem"
          className="grid grid-cols-3 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] gap-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChangeTab(tab.id)}
                className={`min-h-9 rounded-md text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
