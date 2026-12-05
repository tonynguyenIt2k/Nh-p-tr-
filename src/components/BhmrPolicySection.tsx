import React from 'react';
import {
  AlertTriangle,
  Building2,
  Globe,
  Check,
  DollarSign,
} from 'lucide-react';
import { CalculationInputs, BhmrScenario } from '../types';
import { formatVND } from '../utils/calculator';

interface BhmrPolicySectionProps {
  inputs: CalculationInputs;
  onChange: (inputs: CalculationInputs) => void;
  daysUsed: number;
  testDays: number;
}

export const BhmrPolicySection: React.FC<BhmrPolicySectionProps> = ({
  inputs,
  onChange,
  daysUsed,
  testDays,
}) => {
  const isWithin7Days = daysUsed <= 7;
  const isInTestPeriod = daysUsed <= testDays;
  const isAfterTest = daysUsed > testDays;

  const currentScenario = inputs.bhmrScenario || 'none';

  const handleSelectScenario = (sc: BhmrScenario) => {
    onChange({
      ...inputs,
      bhmrScenario: sc,
      bhmrPrice: sc === 'none' ? 0 : inputs.bhmrPrice || 1200000,
    });
  };

  const scenarios: {
    id: BhmrScenario;
    title: string;
    formula: string;
    tag: string;
    spanFull?: boolean;
  }[] = [
    {
      id: 'none',
      title: '1. Chỉ mua máy',
      formula: 'Giá min − Phí nhập trả',
      tag: 'Cơ bản',
    },
    {
      id: 'paid_refund',
      title: '2. Mua máy + BHMR',
      formula: isWithin7Days ? 'Giá min − Phí + 50% BHMR' : 'Giá min − Phí (0% BHMR)',
      tag: isWithin7Days ? '+50%' : '0%',
    },
    {
      id: 'gift',
      title: '3. BHMR tặng kèm',
      formula: '(SEP + BHMR) − Phí',
      tag: 'Gộp gốc',
    },
    {
      id: 'gift_and_upgrade',
      title: '4. Tặng kèm + Nâng cấp',
      formula: '+50% gói nâng cấp',
      tag: '+50% NC',
    },
    {
      id: 'exchange_different_device',
      title: '5. Đổi máy khác + Bù chênh lệch BHMR',
      formula: 'Giá min − Phí + 100% BHMR',
      tag: '+100% BHMR',
      spanFull: true,
    },
  ];

  return (
    <article
      id="section-bhmr-logic"
      className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs tabular-nums font-semibold text-[#A90010] dark:text-[#FF6B78]">
            04
          </span>
          <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
            BHMR &amp; Kịch bản nhập trả
          </h2>
        </div>
        <span className="font-mono text-xs font-semibold tabular-nums text-[#475569] dark:text-[#94A3B8]">
          {isWithin7Days
            ? 'Mốc 1 · ≤7N'
            : isInTestPeriod
            ? `Mốc 2 · 8–${testDays}N`
            : `Mốc 3 · >${testDays}N`}
        </span>
      </header>

      {/* Compact 3-stage Timeline Strip */}
      <div className="grid grid-cols-3 gap-2 mb-3 text-center">
        <div
          className={`px-2 py-2 rounded-lg border transition-colors ${
            isWithin7Days
              ? 'bg-[#FFFBEB] dark:bg-[#451A03] border-[#F59E0B]/50 text-[#92400E] dark:text-[#FDE68A]'
              : 'bg-[#F8FAFC] dark:bg-[#161F2E] border-[#E2E8F0] dark:border-[#263244] text-[#64748B] dark:text-[#64748B]'
          }`}
        >
          <div className="text-xs font-semibold tabular-nums truncate">≤ 7 ngày</div>
          <div className="text-[11px] truncate mt-0.5">Hoàn 50% BHMR</div>
        </div>

        <div
          className={`px-2 py-2 rounded-lg border transition-colors ${
            !isWithin7Days && isInTestPeriod
              ? 'bg-[#FFF1F2] dark:bg-[#3B0D14] border-[#A90010]/40 dark:border-[#FF6B78]/40 text-[#9F1239] dark:text-[#FDA4AF]'
              : 'bg-[#F8FAFC] dark:bg-[#161F2E] border-[#E2E8F0] dark:border-[#263244] text-[#64748B] dark:text-[#64748B]'
          }`}
        >
          <div className="text-xs font-semibold tabular-nums truncate">8 – {testDays} ngày</div>
          <div className="text-[11px] truncate mt-0.5">0% · Đổi 100%</div>
        </div>

        <div
          className={`px-2 py-2 rounded-lg border transition-colors ${
            isAfterTest
              ? 'bg-[#F1F5F9] dark:bg-[#1B2536] border-[#64748B]/40 text-[#0F172A] dark:text-[#F1F5F9]'
              : 'bg-[#F8FAFC] dark:bg-[#161F2E] border-[#E2E8F0] dark:border-[#263244] text-[#64748B] dark:text-[#64748B]'
          }`}
        >
          <div className="text-xs font-semibold tabular-nums truncate">&gt; {testDays} ngày</div>
          <div className="text-[11px] truncate mt-0.5">Khấu hao tháng</div>
        </div>
      </div>

      {/* 5 BHMR Scenarios Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
        {scenarios.map((sc) => {
          const active = currentScenario === sc.id;
          return (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScenario(sc.id)}
              className={`px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors duration-120 cursor-pointer ${
                sc.spanFull ? 'sm:col-span-2' : ''
              } ${
                active
                  ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14]'
                  : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] hover:border-[#64748B]'
              }`}
            >
              <div className="min-w-0">
                <div
                  className={`text-[13px] font-semibold truncate ${
                    active
                      ? 'text-[#9F1239] dark:text-[#FDA4AF]'
                      : 'text-[#0F172A] dark:text-[#F1F5F9]'
                  }`}
                >
                  {sc.title}
                </div>
                <div className="text-xs font-mono truncate text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  {sc.formula}
                </div>
              </div>
              <span
                className={`text-[11px] font-mono font-semibold shrink-0 tabular-nums ${
                  active
                    ? 'text-[#A90010] dark:text-[#FF6B78]'
                    : 'text-[#64748B] dark:text-[#94A3B8]'
                }`}
              >
                {sc.tag}
              </span>
            </button>
          );
        })}
      </div>

      {/* BHMR Price Inputs when scenario requires price */}
      {currentScenario !== 'none' && (
        <div className="p-3 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] mb-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1 text-[#475569] dark:text-[#94A3B8]">
                {currentScenario === 'gift' || currentScenario === 'gift_and_upgrade'
                  ? 'Giá gói BHMR tặng kèm (đ)'
                  : 'Giá gói BHMR (đ)'}
              </label>
              <div className="relative flex items-center">
                <DollarSign className="w-3.5 h-3.5 absolute left-3 text-[#64748B] pointer-events-none" />
                <input
                  type="number"
                  step="50000"
                  min="0"
                  value={inputs.bhmrPrice || ''}
                  onChange={(e) => onChange({ ...inputs, bhmrPrice: Number(e.target.value) })}
                  placeholder="VD: 1500000"
                  className="w-full min-h-9 pl-8 pr-3 py-1.5 text-sm font-mono font-semibold tabular-nums rounded-lg bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
                />
              </div>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[800000, 1200000, 1500000, 2000000].map((pr) => (
                  <button
                    key={pr}
                    type="button"
                    onClick={() => onChange({ ...inputs, bhmrPrice: pr })}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                      inputs.bhmrPrice === pr
                        ? 'bg-[#D70018] text-white'
                        : 'bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:bg-[#E2E8F0] dark:hover:bg-[#2C3A50]'
                    }`}
                  >
                    {pr >= 1000000 ? `${pr / 1000000}tr` : `${pr / 1000}k`}
                  </button>
                ))}
              </div>
            </div>

            {currentScenario === 'gift_and_upgrade' && (
              <div>
                <label className="block text-xs font-semibold mb-1 text-[#475569] dark:text-[#94A3B8]">
                  Giá gói nâng cấp thêm (đ)
                </label>
                <div className="relative flex items-center">
                  <DollarSign className="w-3.5 h-3.5 absolute left-3 text-[#64748B] pointer-events-none" />
                  <input
                    type="number"
                    step="50000"
                    min="0"
                    value={inputs.bhmrUpgradePrice || ''}
                    onChange={(e) => onChange({ ...inputs, bhmrUpgradePrice: Number(e.target.value) })}
                    placeholder="VD: 800000"
                    className="w-full min-h-9 pl-8 pr-3 py-1.5 text-sm font-mono font-semibold tabular-nums rounded-lg bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
                  />
                </div>
                <p className="text-xs font-mono tabular-nums text-[#15803D] dark:text-[#A7F3D0] mt-1.5">
                  Hoàn 50%: +{formatVND(Math.round((inputs.bhmrUpgradePrice || 0) * 0.5))}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4 Special Conditions & Flags */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2.5 border-t border-[#E2E8F0] dark:border-[#263244]">
        <button
          type="button"
          onClick={() => onChange({ ...inputs, hasSBuyback: !inputs.hasSBuyback })}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left cursor-pointer transition-colors min-h-10 ${
            inputs.hasSBuyback
              ? 'border-[#15803D] bg-[#ECFDF5] dark:bg-[#064E3B] text-[#065F46] dark:text-[#A7F3D0]'
              : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#64748B]'
          }`}
        >
          <span
            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
              inputs.hasSBuyback
                ? 'bg-[#15803D] border-[#15803D] text-white'
                : 'border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111824]'
            }`}
          >
            {inputs.hasSBuyback && <Check className="w-3 h-3" />}
          </span>
          <span className="text-xs font-semibold truncate">S-Buyback</span>
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...inputs, isIneligible30Days: !inputs.isIneligible30Days })}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left cursor-pointer transition-colors min-h-10 ${
            inputs.isIneligible30Days
              ? 'border-[#BA1A1A] dark:border-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#450A0A] text-[#991B1B] dark:text-[#FECACA]'
              : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#64748B]'
          }`}
        >
          <span
            className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
              inputs.isIneligible30Days
                ? 'bg-[#BA1A1A] border-[#BA1A1A] text-white'
                : 'border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111824]'
            }`}
          >
            {inputs.isIneligible30Days && <AlertTriangle className="w-2.5 h-2.5" />}
          </span>
          <span className="text-xs font-semibold truncate">≤30N Không ĐK</span>
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...inputs, isCompanyVat: !inputs.isCompanyVat })}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left cursor-pointer transition-colors min-h-10 ${
            inputs.isCompanyVat
              ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#9F1239] dark:text-[#FDA4AF]'
              : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#64748B]'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0 opacity-75" />
          <span className="text-xs font-semibold truncate">VAT Công ty</span>
        </button>

        <button
          type="button"
          onClick={() => onChange({ ...inputs, isDifferentRegion: !inputs.isDifferentRegion })}
          className={`flex items-center gap-2 p-2 rounded-lg border text-left cursor-pointer transition-colors min-h-10 ${
            inputs.isDifferentRegion
              ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#9F1239] dark:text-[#FDA4AF]'
              : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] hover:border-[#64748B]'
          }`}
        >
          <Globe className="w-3.5 h-3.5 shrink-0 opacity-75" />
          <span className="text-xs font-semibold truncate">Bán Trái Miền</span>
        </button>
      </div>
    </article>
  );
};
