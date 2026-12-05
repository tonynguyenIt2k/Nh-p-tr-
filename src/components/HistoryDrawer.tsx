import React from 'react';
import { HistoryItem } from '../types';
import { formatVND } from '../utils/calculator';
import { POLICY_DATABASE } from '../data/policyData';
import { X, Trash2, ArrowRight, History as HistoryIcon } from 'lucide-react';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
  onDeleteHistoryItem: (id: string) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectHistory,
  onClearHistory,
  onDeleteHistoryItem,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex justify-end">
      <div className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs" onClick={onClose} />

      <div className="relative w-full max-w-md h-full flex flex-col z-10 shadow-2xl bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] border-l border-[#E2E8F0] dark:border-[#263244]">
        {/* Header */}
        <header className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#263244] flex items-center justify-between">
          <div>
            <h2 className="font-headline text-base font-bold">Lịch sử định giá</h2>
            <span className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#94A3B8]">
              {history.length} bản ghi gần đây
            </span>
          </div>

          <div className="flex items-center gap-1">
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#BA1A1A] dark:text-[#FCA5A5] hover:bg-[#FEF2F2] dark:hover:bg-[#450A0A] transition-colors cursor-pointer"
                title="Xóa tất cả"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {history.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#475569] dark:text-[#94A3B8]">
              <HistoryIcon className="w-10 h-10 stroke-[1.3] mb-2.5 opacity-40" />
              <div className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Chưa có lịch sử
              </div>
              <p className="text-xs mt-1 max-w-xs">
                Bấm <strong>Lưu</strong> ở thẻ kết quả để lưu nhanh vào danh sách tra cứu.
              </p>
            </div>
          ) : (
            history.map((item) => {
              const policy = POLICY_DATABASE[item.inputs.category] || { shortName: item.inputs.category };
              const timeStr = new Date(item.timestamp).toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
              });
              const dateStr = new Date(item.timestamp).toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
              });

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] hover:border-[#A90010] dark:hover:border-[#FF6B78] transition-colors flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#A90010] dark:text-[#FF6B78]">
                      {policy.shortName}
                    </span>
                    <span className="font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                      {timeStr} · {dateStr}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold truncate">
                        {item.inputs.productName || policy.shortName}
                      </h4>
                      <div className="text-xs font-mono tabular-nums text-[#475569] dark:text-[#94A3B8] mt-0.5">
                        Cơ sở: {formatVND(item.result.basePrice)}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`text-sm font-mono font-bold tabular-nums ${
                          item.result.isEligible && !item.result.isNegotiated
                            ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                            : 'text-[#B45309] dark:text-[#FDE68A]'
                        }`}
                      >
                        {item.result.isEligible && !item.result.isNegotiated
                          ? formatVND(item.result.finalBuybackPrice)
                          : 'Thỏa thuận'}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-[#15803D] dark:text-[#A7F3D0]">
                        Giữ {item.result.retentionRatePercent}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] dark:border-[#263244]">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectHistory(item);
                        onClose();
                      }}
                      className="text-xs font-semibold text-[#A90010] dark:text-[#FF6B78] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Tải lại</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteHistoryItem(item.id)}
                      className="text-[#64748B] hover:text-[#BA1A1A] dark:hover:text-[#FCA5A5] p-1 rounded cursor-pointer"
                      title="Xóa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <footer className="px-4 py-2.5 border-t border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-center text-xs text-[#475569] dark:text-[#94A3B8]">
            Lưu cục bộ trên trình duyệt
          </footer>
        )}
      </div>
    </div>
  );
};
