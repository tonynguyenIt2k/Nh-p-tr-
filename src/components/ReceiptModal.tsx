import React from 'react';
import { X, Printer, CheckCircle2, ShieldCheck, Download, Copy } from 'lucide-react';
import { CalculationInputs, CalculationResult } from '../types';
import { formatVND } from '../utils/calculator';
import { POLICY_DATABASE } from '../data/policyData';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  inputs: CalculationInputs;
  result: CalculationResult;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  isOpen,
  onClose,
  inputs,
  result,
}) => {
  if (!isOpen) return null;

  const policy = POLICY_DATABASE[inputs.category];
  const receiptNumber = `NT-${Date.now().toString().slice(-6)}`;
  const formattedToday = new Date().toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      id="receipt-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/60 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white dark:bg-[#111824] rounded-2xl w-full max-w-3xl max-h-[94vh] flex flex-col shadow-2xl border border-[#E2E8F0] dark:border-[#263244] overflow-hidden"
      >
        {/* Header toolbar */}
        <header className="px-5 py-3.5 bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#263244] no-print">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#D70018] text-white flex items-center justify-center shrink-0">
              <Printer className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-headline text-sm sm:text-base font-bold">
                Biên bản Định Giá Nhập Trả
              </h2>
              <span className="text-xs text-[#475569] dark:text-[#94A3B8] block">
                Mã biên nhận: {receiptNumber}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="min-h-9 px-3.5 py-1.5 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white text-[13px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>In phiếu</span>
            </button>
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

        {/* Printable Receipt Canvas */}
        <div className="flex-1 overflow-auto p-6 sm:p-8 bg-white text-[#0F172A] printable-content font-sans">
          {/* Store Brand Banner */}
          <div className="flex justify-between items-start border-b-2 border-[#0F172A] pb-4 mb-5">
            <div>
              <h1 className="font-headline text-lg font-extrabold uppercase tracking-tight text-[#0F172A]">
                HỆ THỐNG BÁN LẺ CELLPHONES
              </h1>
              <p className="text-xs text-[#475569] mt-0.5 font-medium">
                Bộ Phận Thẩm Định &amp; Nhập Trả Sản Phẩm
              </p>
            </div>
            <div className="text-right">
              <div className="text-[11px] font-bold tracking-wider text-[#475569] uppercase">Mã biên nhận</div>
              <div className="text-base font-bold font-mono text-[#A90010]">{receiptNumber}</div>
              <div className="text-[11px] text-[#475569] font-mono tabular-nums">Ngày lập: {formattedToday}</div>
            </div>
          </div>

          {/* Title */}
          <div className="text-center my-4">
            <h2 className="font-headline text-base font-extrabold uppercase tracking-wider text-[#0F172A]">
              BIÊN BẢN THẨM ĐỊNH &amp; NHẬP TRẢ THU HỒI
            </h2>
            <p className="text-xs text-[#475569]">
              (Căn cứ quy chế khấu hao và chính sách nhập trả hiện hành)
            </p>
          </div>

          {/* Customer & Product Information Grid */}
          <div className="grid grid-cols-2 gap-3.5 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs mb-5">
            <div>
              <div className="text-[#64748B]">Khách hàng:</div>
              <div className="font-semibold text-[#0F172A]">{inputs.customerName || 'Khách lẻ vãng lai'}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Số điện thoại:</div>
              <div className="font-semibold font-mono tabular-nums text-[#0F172A]">{inputs.customerPhone || '—'}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Sản phẩm / Nhóm hàng:</div>
              <div className="font-semibold text-[#0F172A]">{inputs.productName || policy.name}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Serial / IMEI:</div>
              <div className="font-semibold font-mono text-[#0F172A]">{inputs.productSerial || 'Đã đối chiếu'}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Ngày mua hóa đơn:</div>
              <div className="font-semibold font-mono tabular-nums text-[#0F172A]">{inputs.purchaseDate}</div>
            </div>
            <div>
              <div className="text-[#64748B]">Ngày nhập trả:</div>
              <div className="font-semibold font-mono tabular-nums text-[#0F172A]">
                {inputs.returnDate || formattedToday} ({result.daysUsed} ngày)
              </div>
            </div>
            <div>
              <div className="text-[#64748B]">Tình trạng lúc mua:</div>
              <div className="font-semibold text-[#0F172A]">
                {inputs.conditionAtPurchase === 'new' ? 'Hàng Mới' : 'Hàng Cũ'}
              </div>
            </div>
          </div>

          {/* Breakdown Table */}
          <table className="w-full text-xs border border-[#CBD5E1] border-collapse mb-5">
            <thead>
              <tr className="bg-[#F1F5F9] font-semibold text-[#0F172A] border-b border-[#CBD5E1]">
                <th className="p-2.5 text-center border-r border-[#CBD5E1] w-12">STT</th>
                <th className="p-2.5 text-left border-r border-[#CBD5E1]">Hạng mục thẩm định</th>
                <th className="p-2.5 text-left border-r border-[#CBD5E1]">Diễn giải</th>
                <th className="p-2.5 text-center border-r border-[#CBD5E1] w-20">Tỷ lệ</th>
                <th className="p-2.5 text-right w-32">Số tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {result.steps.map((s, idx) => {
                const isBase = s.type === 'base';
                const isFinal = s.type === 'final';
                return (
                  <tr key={idx} className={isFinal ? 'bg-[#FFF1F2] font-bold' : isBase ? 'font-semibold bg-[#F8FAFC]' : ''}>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] font-mono tabular-nums">{idx + 1}</td>
                    <td className="p-2.5 border-r border-[#E2E8F0]">{s.name}</td>
                    <td className="p-2.5 text-[#475569] border-r border-[#E2E8F0]">{s.description}</td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] font-mono tabular-nums">
                      {s.percent !== undefined && s.percent > 0 && !isFinal && !isBase ? `-${s.percent}%` : '—'}
                    </td>
                    <td
                      className={`p-2.5 text-right font-mono tabular-nums font-bold ${
                        isFinal
                          ? 'text-[#A90010] text-sm'
                          : isBase
                          ? 'text-[#0F172A]'
                          : s.type === 'bhmr'
                          ? 'text-[#15803D]'
                          : s.type === 'special_notice'
                          ? 'text-[#B45309] text-[11px]'
                          : 'text-[#BA1A1A]'
                      }`}
                    >
                      {s.type === 'bhmr'
                        ? `+${formatVND(s.amount)}`
                        : s.type === 'special_notice'
                        ? 'Lưu ý'
                        : isFinal || isBase
                        ? formatVND(s.amount)
                        : `-${formatVND(s.amount)}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Grand total highlight */}
          <div className="p-4 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] flex justify-between items-center mb-5">
            <div>
              <div className="text-xs font-bold text-[#9F1239] uppercase tracking-wider">
                Tổng tiền nhập trả trừ phí
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                Tỷ lệ giữ giá {result.retentionRatePercent}% giá trị máy
              </div>
            </div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#A90010] tabular-nums">
              {formatVND(result.finalBuybackPrice)}
            </div>
          </div>

          {/* Exchange Diff Summary (if swapping to another product) */}
          {(inputs.exchangeProductPrice || 0) > 0 && (() => {
            const targetPrice = inputs.exchangeProductPrice || 0;
            const diff = targetPrice - result.finalBuybackPrice;
            return (
              <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] mb-5 text-xs space-y-1.5">
                <div className="font-bold uppercase tracking-wider text-[#0F172A]">
                  Quy đổi nhập đổi bù chênh
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569]">Giá sản phẩm đổi sang:</span>
                  <span className="font-mono font-semibold tabular-nums">{formatVND(targetPrice)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#475569]">Trừ giá trị nhập trả:</span>
                  <span className="font-mono font-semibold tabular-nums text-[#15803D]">
                    -{formatVND(result.finalBuybackPrice)}
                  </span>
                </div>
                <div className="flex justify-between pt-1.5 border-t border-dashed border-[#CBD5E1] text-sm font-bold">
                  <span>
                    {diff > 0 ? 'Khách cần bù thêm:' : diff < 0 ? 'Hoàn lại cho khách:' : 'Đổi ngang:'}
                  </span>
                  <span className={`font-mono tabular-nums ${diff > 0 ? 'text-[#A90010]' : 'text-[#15803D]'}`}>
                    {formatVND(Math.abs(diff))}
                  </span>
                </div>
              </div>
            );
          })()}

          {/* Staff notes */}
          {inputs.staffNotes && (
            <div className="mb-6 p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs">
              <span className="font-bold text-slate-900 uppercase text-[10px] tracking-wider block mb-0.5">Ghi chú bổ sung:</span>
              <span className="text-slate-700">{inputs.staffNotes}</span>
            </div>
          )}

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 text-center text-xs mt-10 pt-4 border-t border-slate-300">
            <div>
              <div className="font-black text-slate-900 uppercase">KHÁCH HÀNG</div>
              <div className="text-[10px] text-slate-400 italic mb-16">(Ký và ghi rõ họ tên)</div>
              <div className="font-semibold text-slate-700">{inputs.customerName || '...........................................'}</div>
            </div>

            <div>
              <div className="font-black text-slate-900 uppercase">NHÂN VIÊN THẨM ĐỊNH / THU NGÂN</div>
              <div className="text-[10px] text-slate-400 italic mb-16">(Ký và ghi rõ họ tên)</div>
              <div className="font-semibold text-slate-700">...........................................</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
