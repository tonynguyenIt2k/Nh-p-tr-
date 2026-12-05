import React from 'react';
import { CalculationInputs, ProductType } from '../types';
import { POLICY_DATABASE } from '../data/policyData';
import { calculateBuybackPrice, formatVND } from '../utils/calculator';

interface QuickCompareTabProps {
  inputs: CalculationInputs;
  onSelectCategory: (cat: ProductType) => void;
}

export const QuickCompareTab: React.FC<QuickCompareTabProps> = ({ inputs }) => {
  const policy = POLICY_DATABASE[inputs.category];
  const baseRes = calculateBuybackPrice(inputs);
  const currentBasePrice = baseRes.basePrice;

  if (currentBasePrice <= 0) {
    return (
      <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-6 sm:p-8 shadow-xs text-center">
        <h2 className="font-headline text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
          Chưa có dữ liệu mốc ngày
        </h2>
        <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-1.5">
          Nhập giá hóa đơn hoặc giá bán hiện tại ở tab Tính giá để xem lộ trình khấu hao theo các mốc ngày.
        </p>
      </article>
    );
  }

  const milestones = [
    { label: 'Ngày 7 (Trong test)', days: 7 },
    { label: 'Ngày 15 (Trong test)', days: 15 },
    { label: `Cuối test (${policy.testDays}N)`, days: policy.testDays || 30 },
    { label: 'Tháng 2 (31N)', days: 31 },
    { label: '2 Tháng (60N)', days: 60 },
    { label: '3 Tháng (90N)', days: 90 },
    { label: '6 Tháng (180N)', days: 180 },
    { label: '1 Năm (365N)', days: 365 },
  ];

  const basePurchaseDate = new Date(inputs.purchaseDate || new Date().toISOString().split('T')[0]);

  const compareRows = milestones.map((m) => {
    const milestoneDate = new Date(basePurchaseDate.getTime() + m.days * 86400000);
    const d = new Date();
    d.setDate(d.getDate() - m.days);

    const simInputs: CalculationInputs = {
      ...inputs,
      purchaseDate: d.toISOString().split('T')[0],
      returnDate: new Date().toISOString().split('T')[0],
    };

    const simResult = calculateBuybackPrice(simInputs);

    return {
      milestone: m.label,
      days: m.days,
      dateLabel: milestoneDate.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
      result: simResult,
    };
  });

  return (
    <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 sm:p-5 shadow-xs">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E2E8F0] dark:border-[#263244]">
        <div>
          <h2 className="font-headline text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
            Bảng Mốc Ngày &amp; Lộ Trình Khấu Hao
          </h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
            Giá cơ sở:{' '}
            <strong className="font-mono tabular-nums text-[#0F172A] dark:text-[#F1F5F9]">
              {formatVND(currentBasePrice)}
            </strong>{' '}
            · Tính theo quy chế nhóm hàng đang chọn.
          </p>
        </div>
        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#9F1239] dark:text-[#FDA4AF] self-start sm:self-auto">
          {policy.shortName}
        </span>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {compareRows.map((row, idx) => {
          const res = row.result;
          return (
            <div
              key={idx}
              className="p-3.5 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className={`font-semibold ${
                      res.isInTestPeriod
                        ? 'text-[#065F46] dark:text-[#A7F3D0]'
                        : 'text-[#92400E] dark:text-[#FDE68A]'
                    }`}
                  >
                    {res.isInTestPeriod ? 'Trong bao test' : `Tháng ${res.monthsPassed}`}
                  </span>
                  <span className="font-mono tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                    {row.dateLabel}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] mt-1">
                  {row.milestone}
                </h3>
              </div>

              <div className="space-y-1 border-y border-[#E2E8F0] dark:border-[#263244] py-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Khấu trừ</span>
                  <span className="font-mono font-semibold tabular-nums text-[#BA1A1A] dark:text-[#FCA5A5]">
                    -{res.totalDeductionPercent}% ({formatVND(res.totalDeductionAmount)})
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#475569] dark:text-[#94A3B8]">Giữ giá</span>
                  <span className="font-mono font-semibold tabular-nums text-[#15803D] dark:text-[#A7F3D0]">
                    {res.retentionRatePercent}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs text-[#475569] dark:text-[#94A3B8]">Khách nhận</span>
                {res.isEligible && !res.isNegotiated ? (
                  <span className="font-mono font-bold tabular-nums text-sm text-[#0F172A] dark:text-[#F1F5F9]">
                    {formatVND(res.finalBuybackPrice)}
                  </span>
                ) : res.isNegotiated ? (
                  <span className="font-mono font-semibold text-xs text-[#B45309] dark:text-[#FDE68A]">
                    Thỏa thuận
                  </span>
                ) : (
                  <span className="font-mono font-bold text-[11px] px-1.5 py-0.5 rounded bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2]">
                    K.NHẬP
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </article>
  );
};
