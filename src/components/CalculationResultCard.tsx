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
  ArrowLeftRight,
  X,
} from 'lucide-react';
import { CalculationInputs, CalculationResult } from '../types';
import { formatVND } from '../utils/calculator';
import { POLICY_DATABASE } from '../data/policyData';
import { generateShortFormulaSummary } from '../utils/shortSummary';
import { parseSmartPrice } from '../utils/pasteParser';
import { QuickPasteModal } from './QuickPasteModal';

interface CalculationResultCardProps {
  inputs: CalculationInputs;
  result: CalculationResult;
  onChangeInputs?: (inputs: CalculationInputs) => void;
  onSaveToHistory: () => void;
  onOpenReceipt: () => void;
}

function formatCompactExchange(amount: number, useThousands: boolean): string {
  if (useThousands) {
    const val = amount / 1_000;
    return val.toLocaleString('vi-VN', {
      maximumFractionDigits: val % 1 === 0 ? 0 : 1,
    });
  }
  return amount.toLocaleString('vi-VN');
}

export const CalculationResultCard: React.FC<CalculationResultCardProps> = ({
  inputs,
  result,
  onChangeInputs,
  onSaveToHistory,
  onOpenReceipt,
}) => {
  const [copiedShort, setCopiedShort] = useState(false);
  const [copiedExchange, setCopiedExchange] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isExchangePasteOpen, setIsExchangePasteOpen] = useState(false);

  const policy = POLICY_DATABASE[inputs.category];
  const hasPurchaseDate = Boolean(inputs.purchaseDate);
  const hasBasePrice = result.basePrice > 0;
  const isAwaitingInput = (!hasPurchaseDate || !hasBasePrice) && policy.allowReturn && !inputs.isIneligible30Days;
  const shortFormula = generateShortFormulaSummary(inputs, result);

  const exchangePrice = inputs.exchangeProductPrice || 0;
  const exchangeDiff = exchangePrice > 0 ? exchangePrice - result.finalBuybackPrice : 0;
  const useThousandsExchange =
    exchangePrice >= 1_000_000 &&
    exchangePrice % 1_000 === 0 &&
    result.finalBuybackPrice % 1_000 === 0;

  const exchangeShortLine =
    exchangePrice > 0
      ? `Đổi máy: ${formatCompactExchange(exchangePrice, useThousandsExchange)} - ${formatCompactExchange(
          result.finalBuybackPrice,
          useThousandsExchange
        )} (nhập trả) = ${
          exchangeDiff > 0
            ? `Bù thêm ${formatCompactExchange(exchangeDiff, useThousandsExchange)}`
            : exchangeDiff < 0
            ? `Hoàn khách ${formatCompactExchange(Math.abs(exchangeDiff), useThousandsExchange)}`
            : 'Đổi ngang 0'
        }`
      : '';

  const handleExchangePriceChange = (newPrice: number) => {
    if (!onChangeInputs) return;
    onChangeInputs({
      ...inputs,
      exchangeProductPrice: Math.max(0, newPrice),
    });
  };

  const handlePasteExchangePrice = async () => {
    try {
      if (navigator?.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const parsed = parseSmartPrice(text);
          if (parsed && parsed > 0) {
            handleExchangePriceChange(parsed);
            return;
          }
        }
      }
    } catch {
      // Clipboard blocked in iframe
    }
    setIsExchangePasteOpen(true);
  };

  const handleCopyShort = () => {
    navigator.clipboard.writeText(shortFormula).catch(() => {});
    setCopiedShort(true);
    setTimeout(() => setCopiedShort(false), 2000);
  };

  const handleCopyExchange = () => {
    if (!exchangeShortLine) return;
    const text = `${shortFormula}\n${exchangeShortLine}`;
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedExchange(true);
    setTimeout(() => setCopiedExchange(false), 2000);
  };

  const handleCopyFull = () => {
    const exchangeBlock =
      result.isEligible && !result.isNegotiated && exchangePrice > 0
        ? `\n----------------------------------------\n- Giá sản phẩm đổi sang: ${formatVND(exchangePrice)}\n- Trừ giá trị nhập trả: -${formatVND(result.finalBuybackPrice)}\n>>> ${
            exchangeDiff > 0
              ? `KHÁCH CẦN BÙ THÊM: ${formatVND(exchangeDiff)}`
              : exchangeDiff < 0
              ? `HOÀN LẠI CHO KHÁCH: ${formatVND(Math.abs(exchangeDiff))}`
              : 'ĐỔI NGANG: 0 ₫'
          }`
        : '';

    const summaryText = `
=== ĐỊNH GIÁ NHẬP TRẢ ===
- Nhóm hàng: ${policy.name}
- Ngày mua: ${inputs.purchaseDate} | Nhập trả: ${inputs.returnDate || new Date().toISOString().split('T')[0]} (${result.daysUsed} ngày)
- Giá cơ sở: ${formatVND(result.basePrice)}
----------------------------------------
${result.isEligible && !result.isNegotiated ? `- Phí chính sách: -${result.policyBaseFeePercent}% (${formatVND(result.policyBaseFeeAmount)})
${result.monthlyDepreciationPercent > 0 ? `- Khấu hao tháng: -${result.monthlyDepreciationPercent}% (${formatVND(result.monthlyDepreciationAmount)})\n` : ''}${result.missingBoxAmount > 0 ? `- Thiếu hộp: -${result.missingBoxPercent}% (${formatVND(result.missingBoxAmount)})\n` : ''}${result.missingAccessoriesAmount > 0 ? `- Thiếu ${inputs.missingAccessoriesCount} PK: -${result.missingAccessoriesPercent}% (${formatVND(result.missingAccessoriesAmount)})\n` : ''}${result.bhmrAdjustmentAmount > 0 ? `- Hoàn BHMR: +${formatVND(result.bhmrAdjustmentAmount)}\n` : ''}>>> GIÁ NHẬP TRẢ: ${formatVND(result.finalBuybackPrice)} (Giữ ${result.retentionRatePercent}%)` : result.isNegotiated ? `>>> GIÁ THỎA THUẬN TẠI CỬA HÀNG` : `>>> KHÔNG NHẬP TRẢ: ${result.ineligibleReason}`}${exchangeBlock}
----------------------------------------
Công thức: ${shortFormula}${exchangeShortLine ? `\n${exchangeShortLine}` : ''}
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
      {isAwaitingInput ? (
        <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 sm:p-5 shadow-sm transition-colors">
          <header className="pb-4 border-b border-[#E2E8F0] dark:border-[#263244]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                Giá nhập trả đề xuất
              </span>
              <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                Chờ nhập liệu
              </span>
            </div>

            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <p
                id="final-buyback-price"
                className="font-display text-3xl sm:text-[34px] font-extrabold leading-tight tracking-tight tabular-nums text-[#94A3B8] dark:text-[#64748B]"
              >
                —
              </p>
            </div>
          </header>

          <div className="pt-4 space-y-2.5">
            <p className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">
              Nhập tối thiểu 2 thông tin sau để định giá:
            </p>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244]">
                <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  1. Ngày mua hóa đơn
                </span>
                {hasPurchaseDate ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] dark:text-[#A7F3D0]">
                    <Check className="w-3.5 h-3.5" />
                    Đã nhập
                  </span>
                ) : (
                  <span className="text-[#64748B] dark:text-[#94A3B8]">Chưa nhập</span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244]">
                <span className="font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                  2. Giá hóa đơn hoặc giá hiện tại
                </span>
                {hasBasePrice ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] dark:text-[#A7F3D0]">
                    <Check className="w-3.5 h-3.5" />
                    Đã nhập
                  </span>
                ) : (
                  <span className="text-[#64748B] dark:text-[#94A3B8]">Chưa nhập</span>
                )}
              </div>
            </div>
          </div>
        </article>
      ) : result.isEligible && !result.isNegotiated ? (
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

      {/* NHẬP ĐỔI BÙ CHÊNH SANG SẢN PHẨM KHÁC */}
      {!isAwaitingInput && result.isEligible && !result.isNegotiated && onChangeInputs && (
        <article
          id="section-exchange-diff"
          className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
        >
          <header className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
            <div className="flex items-center gap-1.5">
              <ArrowLeftRight className="w-4 h-4 text-[#A90010] dark:text-[#FF6B78] shrink-0" />
              <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                Nhập đổi bù chênh
              </h3>
            </div>
            {exchangePrice > 0 ? (
              <button
                type="button"
                onClick={() => handleExchangePriceChange(0)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] dark:text-[#94A3B8] hover:text-[#A90010] dark:hover:text-[#FF6B78] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Xóa</span>
              </button>
            ) : (
              <span className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                Đổi sang máy khác
              </span>
            )}
          </header>

          {/* Price Input for Target Product */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="input-exchange-price"
              className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]"
            >
              Giá sản phẩm muốn đổi sang (đ)
            </label>
            <div className="relative flex items-center">
              <input
                id="input-exchange-price"
                type="number"
                inputMode="numeric"
                step="50000"
                min="0"
                value={exchangePrice || ''}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData('text');
                  if (pasted) {
                    const parsed = parseSmartPrice(pasted);
                    if (parsed && parsed > 0) {
                      e.preventDefault();
                      handleExchangePriceChange(parsed);
                    }
                  }
                }}
                onChange={(e) => handleExchangePriceChange(Number(e.target.value))}
                placeholder="Nhập hoặc dán giá máy mới..."
                className="w-full min-h-10 pl-3 pr-14 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
              />
              <button
                type="button"
                onClick={handlePasteExchangePrice}
                title="Dán giá sản phẩm đổi sang"
                className="absolute right-1.5 px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:text-[#A90010] dark:hover:text-[#FF6B78] text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                Dán
              </button>
            </div>

            {/* Quick shortcuts */}
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs tabular-nums text-[#475569] dark:text-[#94A3B8]">
                {exchangePrice > 0 ? formatVND(exchangePrice) : 'Chưa nhập giá'}
              </span>
              <div className="flex gap-1">
                {[
                  { label: '= Giá mua', val: inputs.purchasePrice },
                  { label: '+2tr', val: (exchangePrice || inputs.purchasePrice) + 2_000_000 },
                  { label: '+5tr', val: (exchangePrice || inputs.purchasePrice) + 5_000_000 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => handleExchangePriceChange(btn.val)}
                    className="px-2 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#1B2536] hover:bg-[#E2E8F0] dark:hover:bg-[#232F42] text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Exchange Calculation Result */}
          {exchangePrice > 0 && (
            <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#263244] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#475569] dark:text-[#94A3B8]">Giá sản phẩm mới</span>
                <span className="font-mono font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
                  {formatVND(exchangePrice)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#475569] dark:text-[#94A3B8]">Trừ giá trị nhập trả</span>
                <span className="font-mono font-semibold tabular-nums text-[#15803D] dark:text-[#A7F3D0]">
                  -{formatVND(result.finalBuybackPrice)}
                </span>
              </div>

              <div className="pt-2 border-t border-dashed border-[#E2E8F0] dark:border-[#263244] flex items-baseline justify-between gap-2">
                <span
                  className={`text-[13px] font-semibold ${
                    exchangeDiff > 0
                      ? 'text-[#9F1239] dark:text-[#FDA4AF]'
                      : exchangeDiff < 0
                      ? 'text-[#065F46] dark:text-[#A7F3D0]'
                      : 'text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  {exchangeDiff > 0
                    ? 'Khách cần bù thêm'
                    : exchangeDiff < 0
                    ? 'Hoàn lại cho khách'
                    : 'Đổi ngang'}
                </span>
                <span
                  id="exchange-diff-amount"
                  className={`font-display text-2xl font-extrabold tabular-nums ${
                    exchangeDiff > 0
                      ? 'text-[#A90010] dark:text-[#FF6B78]'
                      : exchangeDiff < 0
                      ? 'text-[#15803D] dark:text-[#A7F3D0]'
                      : 'text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  {formatVND(Math.abs(exchangeDiff))}
                </span>
              </div>

              {/* 1-Tap Copy Exchange Formula */}
              <button
                type="button"
                onClick={handleCopyExchange}
                title="Chạm để sao chép công thức đổi máy bù chênh"
                className="w-full text-left p-2.5 rounded-lg bg-[#F8FAFC] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] hover:border-[#A90010] dark:hover:border-[#FF6B78] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
                    {copiedExchange ? 'Đã chép công thức bù chênh' : 'Chép công thức nhập đổi'}
                  </span>
                  {copiedExchange ? (
                    <Check className="w-3.5 h-3.5 text-[#15803D] dark:text-[#A7F3D0]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-[#A90010] dark:text-[#FF6B78]" />
                  )}
                </div>
                <p className="font-mono text-xs font-semibold tabular-nums text-[#0F172A] dark:text-[#F1F5F9] break-words">
                  {exchangeShortLine}
                </p>
              </button>
            </div>
          )}
        </article>
      )}

      {/* FUTURE PROJECTION */}
      {!isAwaitingInput && result.isEligible && !result.isNegotiated && policy.feeSubsequentMonthNew !== null && (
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

      {/* Quick Paste Modal for Exchange Price */}
      <QuickPasteModal
        isOpen={isExchangePasteOpen}
        onClose={() => setIsExchangePasteOpen(false)}
        type="price"
        title="Dán Giá Sản Phẩm Đổi Sang"
        fieldLabel="Giá bán sản phẩm khách muốn đổi sang"
        onApplyPrice={(price) => handleExchangePriceChange(price)}
      />
    </div>
  );
};
