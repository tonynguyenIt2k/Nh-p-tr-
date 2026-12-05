import React, { useState } from 'react';
import {
  AlertTriangle,
  XCircle,
  Copy,
  ReceiptText,
  BookmarkPlus,
  Clock,
  Check,
  FileText,
} from 'lucide-react';
import { CalculationInputs, CalculationResult } from '../types';
import { formatVND } from '../utils/calculator';
import { POLICY_DATABASE } from '../data/policyData';
import { generateShortFormulaSummary } from '../utils/shortSummary';

interface CalculationResultCardProps {
  inputs: CalculationInputs;
  result: CalculationResult;
  onSaveToHistory: () => void;
  onOpenReceipt: () => void;
}

export const CalculationResultCard: React.FC<CalculationResultCardProps> = ({
  inputs,
  result,
  onSaveToHistory,
  onOpenReceipt,
}) => {
  const [copiedShort, setCopiedShort] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const policy = POLICY_DATABASE[inputs.category];
  const shortFormula = generateShortFormulaSummary(inputs, result);

  const handleCopyShort = () => {
    navigator.clipboard.writeText(shortFormula).catch(() => {});
    setCopiedShort(true);
    setTimeout(() => setCopiedShort(false), 2000);
  };

  const handleCopyFull = () => {
    const summaryText = `
=== ĐỊNH GIÁ NHẬP TRẢ ===
- Nhóm hàng: ${policy.name}
- Ngày mua: ${inputs.purchaseDate} | Nhập trả: ${inputs.returnDate || new Date().toISOString().split('T')[0]} (${result.daysUsed} ngày)
- Giá cơ sở: ${formatVND(result.basePrice)}
----------------------------------------
${result.isEligible && !result.isNegotiated ? `- Phí chính sách: -${result.policyBaseFeePercent}% (${formatVND(result.policyBaseFeeAmount)})
${result.monthlyDepreciationPercent > 0 ? `- Khấu hao tháng: -${result.monthlyDepreciationPercent}% (${formatVND(result.monthlyDepreciationAmount)})\n` : ''}${result.missingBoxAmount > 0 ? `- Thiếu hộp: -${result.missingBoxPercent}% (${formatVND(result.missingBoxAmount)})\n` : ''}${result.missingAccessoriesAmount > 0 ? `- Thiếu ${inputs.missingAccessoriesCount} PK: -${result.missingAccessoriesPercent}% (${formatVND(result.missingAccessoriesAmount)})\n` : ''}${result.bhmrAdjustmentAmount > 0 ? `- Hoàn BHMR: +${formatVND(result.bhmrAdjustmentAmount)}\n` : ''}>>> GIÁ NHẬP TRẢ: ${formatVND(result.finalBuybackPrice)} (Giữ ${result.retentionRatePercent}%)` : result.isNegotiated ? `>>> GIÁ THỎA THUẬN TẠI CỬA HÀNG` : `>>> KHÔNG NHẬP TRẢ: ${result.ineligibleReason}`}
----------------------------------------
Công thức: ${shortFormula}
    `.trim();

    navigator.clipboard.writeText(summaryText).catch(() => {});
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2000);
  };

  const handleSave = () => {
    onSaveToHistory();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const rawBeforeRounding = Math.max(
    0,
    result.basePrice - result.totalDeductionAmount + (result.bhmrAdjustmentAmount || 0)
  );
  const roundingDiff = result.finalBuybackPrice - rawBeforeRounding;

  const receiptSteps = result.steps.filter((s) => s.type !== 'final');

  return (
    <div id="calculation-result-panel" className="flex flex-col gap-3.5">
      {/* HERO VALUATION PANEL */}
      {result.isEligible && !result.isNegotiated ? (
        <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 sm:p-5 shadow-sm transition-colors">
          {/* Hero Header */}
          <header className="pb-4 border-b border-[#E2E8F0] dark:border-[#263244]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                Giá nhập trả đề xuất
              </span>
              <span className="text-xs font-semibold tabular-nums text-[#065F46] dark:text-[#A7F3D0]">
                {result.isInTestPeriod ? 'Trong bao test' : `Sau test · Tháng ${result.monthsPassed}`}
                <span aria-hidden="true" className="mx-1 opacity-50">·</span>
                Hợp lệ
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2 flex-wrap">
              <p
                id="final-buyback-price"
                className="font-display text-3xl sm:text-[34px] font-extrabold leading-tight tracking-tight tabular-nums text-[#0F172A] dark:text-[#F1F5F9]"
              >
                {formatVND(result.finalBuybackPrice)}
              </p>
              <span className="font-mono text-sm tabular-nums font-semibold text-[#15803D] dark:text-[#A7F3D0]">
                Giữ {result.retentionRatePercent}%
              </span>
            </div>

            {/* Quick Formula 1-Tap Copy Block */}
            <button
              type="button"
              onClick={handleCopyShort}
              title="Chạm để sao chép công thức nhanh"
              className="mt-3 w-full text-left p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] hover:border-[#A90010] dark:hover:border-[#FF6B78] transition-colors duration-120 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
                  {copiedShort ? 'Đã sao chép công thức' : 'Công thức nhanh (Chạm để sao chép)'}
                </span>
                {copiedShort ? (
                  <Check className="w-4 h-4 text-[#15803D] dark:text-[#A7F3D0] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#A90010] dark:text-[#FF6B78] shrink-0" />
                )}
              </div>
              <p className="font-mono text-[13px] font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9] break-words">
                {shortFormula}
              </p>
            </button>
          </header>

          {/* Financial Receipt Breakdown */}
          <div className="py-3.5 flex flex-col gap-2.5 text-sm">
            {receiptSteps.map((step, idx) => {
              const isBase = step.type === 'base';
              const isBhmr = step.type === 'bhmr';
              const isNotice = step.type === 'special_notice';
              const isSBuyback = step.type === 'sbuyback';

              return (
                <div key={idx} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[13px] ${
                          isBase
                            ? 'font-semibold text-[#0F172A] dark:text-[#F1F5F9]'
                            : isNotice
                            ? 'font-semibold text-[#92400E] dark:text-[#FDE68A]'
                            : isBhmr || isSBuyback
                            ? 'font-semibold text-[#065F46] dark:text-[#A7F3D0]'
                            : 'text-[#475569] dark:text-[#94A3B8]'
                        }`}
                      >
                        {step.name}
                      </span>
                      {step.percent !== undefined && step.percent > 0 && !isBase && !isBhmr && !isSBuyback && (
                        <span className="font-mono text-xs tabular-nums font-semibold text-[#BA1A1A] dark:text-[#FCA5A5]">
                          (-{step.percent}%)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#64748B] dark:text-[#94A3B8] truncate">
                      {step.description}
                    </p>
                  </div>

                  <span
                    className={`font-mono text-[13px] tabular-nums font-semibold shrink-0 ${
                      isBase
                        ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                        : isBhmr
                        ? 'text-[#15803D] dark:text-[#A7F3D0]'
                        : isSBuyback
                        ? 'text-[#065F46] dark:text-[#A7F3D0]'
                        : isNotice
                        ? 'text-[#B45309] dark:text-[#FDE68A]'
                        : 'text-[#BA1A1A] dark:text-[#FCA5A5]'
                    }`}
                  >
                    {isBhmr
                      ? `+${formatVND(step.amount)}`
                      : isNotice
                      ? 'Quy chuẩn'
                      : isBase || isSBuyback
                      ? formatVND(step.amount)
                      : `-${formatVND(step.amount)}`}
                  </span>
                </div>
              );
            })}

            <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-dashed border-[#E2E8F0] dark:border-[#263244]">
              <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Làm tròn nghìn đồng
              </span>
              <span className="font-mono text-xs tabular-nums text-[#475569] dark:text-[#94A3B8]">
                {roundingDiff === 0 ? '0 ₫' : `${roundingDiff > 0 ? '+' : ''}${formatVND(roundingDiff)}`}
              </span>
            </div>
          </div>

          {/* 3 Primary Action Buttons */}
          <footer className="pt-3 border-t border-[#E2E8F0] dark:border-[#263244]">
            <div className="grid grid-cols-3 gap-2">
              <button
                id="btn-copy-result"
                type="button"
                onClick={handleCopyShort}
                className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
              >
                {copiedShort ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedShort ? 'Đã chép' : 'Sao chép'}</span>
              </button>

              <button
                id="btn-open-receipt"
                type="button"
                onClick={onOpenReceipt}
                className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
              >
                <ReceiptText className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                <span>In phiếu</span>
              </button>

              <button
                id="btn-save-history"
                type="button"
                onClick={handleSave}
                className="inline-flex items-center justify-center gap-1.5 min-h-10 px-3 py-2 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap"
              >
                {savedSuccess ? (
                  <Check className="w-4 h-4 text-[#15803D] dark:text-[#A7F3D0]" />
                ) : (
                  <BookmarkPlus className="w-4 h-4 text-[#475569] dark:text-[#94A3B8]" />
                )}
                <span>{savedSuccess ? 'Đã lưu' : 'Lưu'}</span>
              </button>
            </div>

            <div className="pt-2.5 text-center">
              <button
                type="button"
                onClick={handleCopyFull}
                className="text-xs text-[#475569] dark:text-[#94A3B8] hover:text-[#A90010] dark:hover:text-[#FF6B78] hover:underline cursor-pointer inline-flex items-center gap-1 transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{copiedFull ? 'Đã sao chép báo giá chi tiết' : 'Chép báo giá chi tiết'}</span>
              </button>
            </div>
          </footer>
        </article>
      ) : result.isNegotiated ? (
        <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#F59E0B]/60 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#B45309] dark:text-[#FDE68A]">
              Thỏa thuận tại quầy
            </span>
            <AlertTriangle className="w-4 h-4 text-[#B45309] dark:text-[#FDE68A]" />
          </div>

          <h3 className="font-headline text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
            Thu Mua Giá Thỏa Thuận
          </h3>
          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8] mb-3.5">
            {result.ineligibleReason}
          </p>

          <button
            type="button"
            onClick={handleCopyShort}
            className="w-full min-h-10 py-2 px-3 rounded-lg bg-[#B45309] hover:bg-[#92400E] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer mb-3 transition-colors"
          >
            {copiedShort ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copiedShort ? 'Đã sao chép' : 'Sao chép ghi chú'}</span>
          </button>

          <div className="p-3 rounded-lg border border-[#F59E0B]/30 bg-[#FFFBEB] dark:bg-[#451A03] text-xs space-y-1 text-[#92400E] dark:text-[#FDE68A]">
            <div className="font-semibold">Quy trình xử lý:</div>
            <p>1. Kiểm tra mainboard, màn hình, nguồn tại cửa hàng.</p>
            <p>2. Đối chiếu bảng giá thu mua từ cung ứng.</p>
          </div>
        </article>
      ) : (
        <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#BA1A1A]/50 dark:border-[#FCA5A5]/40 p-4 sm:p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-[#BA1A1A] dark:text-[#FCA5A5]">
              Từ chối nhập trả
            </span>
            <XCircle className="w-4 h-4 text-[#BA1A1A] dark:text-[#FCA5A5]" />
          </div>

          <h3 className="font-headline text-lg font-bold text-[#0F172A] dark:text-[#F1F5F9] mb-1.5">
            Không Hỗ Trợ Nhập Trả
          </h3>
          <p className="text-xs leading-relaxed text-[#475569] dark:text-[#94A3B8]">
            {result.ineligibleReason}
          </p>
        </article>
      )}

      {/* FUTURE PROJECTION */}
      {result.isEligible && !result.isNegotiated && policy.feeSubsequentMonthNew !== null && (
        <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs">
          <header className="flex items-center gap-1.5 pb-2 mb-2 border-b border-[#E2E8F0] dark:border-[#263244]">
            <Clock className="w-4 h-4 text-[#A90010] dark:text-[#FF6B78]" />
            <h3 className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Dự báo khấu hao thêm
            </h3>
          </header>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between items-center py-1 border-b border-[#F1F5F9] dark:border-[#1B2536]">
              <span className="text-[#475569] dark:text-[#94A3B8]">+1 tháng (+30 ngày)</span>
              <span className="font-mono font-semibold tabular-nums text-[#BA1A1A] dark:text-[#FCA5A5]">
                -{policy.feeSubsequentMonthNew}% (~{formatVND(Math.round((result.basePrice * policy.feeSubsequentMonthNew) / 100))})
              </span>
            </div>

            <div className="flex justify-between items-center py-1">
              <span className="text-[#475569] dark:text-[#94A3B8]">+3 tháng (+90 ngày)</span>
              <span className="font-mono font-semibold tabular-nums text-[#BA1A1A] dark:text-[#FCA5A5]">
                -{(policy.feeSubsequentMonthNew || 0) * 3}% (~{formatVND(Math.round((result.basePrice * (policy.feeSubsequentMonthNew || 0) * 3) / 100))})
              </span>
            </div>
          </div>
        </article>
      )}
    </div>
  );
};
