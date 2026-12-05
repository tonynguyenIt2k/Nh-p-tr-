import React, { useState } from 'react';
import { X, Search, Filter, LayoutGrid, Table, FileSpreadsheet } from 'lucide-react';
import { POLICY_DATABASE } from '../data/policyData';
import { ProductType } from '../types';
import { OfficialPolicyTable } from './OfficialPolicyTable';

interface PolicyReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCategory?: (catId: ProductType) => void;
  currentSelectedCategory?: ProductType;
}

export const PolicyReferenceModal: React.FC<PolicyReferenceModalProps> = ({
  isOpen,
  onClose,
  onSelectCategory,
  currentSelectedCategory,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAllowedOnly, setFilterAllowedOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'matrix' | 'cards' | 'table'>('matrix');

  if (!isOpen) return null;

  const policies = Object.values(POLICY_DATABASE).filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.shortName.toLowerCase().includes(searchTerm.toLowerCase());
    if (filterAllowedOnly) {
      return matchSearch && item.allowReturn;
    }
    return matchSearch;
  });

  return (
    <div
      id="policy-modal-overlay"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0F172A]/50 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rounded-2xl w-full max-w-6xl max-h-[92vh] flex flex-col shadow-2xl border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] overflow-hidden"
      >
        {/* Modal Header */}
        <header className="px-5 py-3.5 flex items-center justify-between border-b border-[#E2E8F0] dark:border-[#263244]">
          <div>
            <h2 className="font-headline text-base font-bold">
              Quy chế Nhập trả CellphoneS
            </h2>
            <span className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Tra cứu bảng phí khấu hao &amp; điều kiện thu mua theo nhóm hàng
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        {/* View Mode Toolbar */}
        <div className="px-4 py-2.5 border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244]">
            <button
              type="button"
              onClick={() => setViewMode('matrix')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'matrix'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Bảng chuẩn</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Thẻ</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3 py-1 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Danh sách</span>
            </button>
          </div>

          {viewMode !== 'matrix' && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#64748B] pointer-events-none" />
                <input
                  type="text"
                  placeholder="Tìm nhóm hàng..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78]"
                />
              </div>

              <button
                type="button"
                onClick={() => setFilterAllowedOnly(!filterAllowedOnly)}
                className={`px-3 py-1.5 text-xs rounded-lg font-semibold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                  filterAllowedOnly
                    ? 'bg-[#FFF1F2] dark:bg-[#3B0D14] border-[#A90010] dark:border-[#FF6B78] text-[#9F1239] dark:text-[#FDA4AF]'
                    : 'bg-white dark:bg-[#111824] border-[#E2E8F0] dark:border-[#263244] text-[#475569] dark:text-[#94A3B8]'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Được nhập</span>
              </button>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto p-4">
          {viewMode === 'matrix' ? (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[#475569] dark:text-[#94A3B8]">
                <span>Nhấn vào một dòng để chọn nhanh nhóm hàng vào bảng tính</span>
                <span className="font-mono tabular-nums font-semibold">
                  {policies.length} nhóm hàng
                </span>
              </div>
              <OfficialPolicyTable
                currentCategory={currentSelectedCategory}
                onSelectCategory={(cat) => {
                  if (onSelectCategory) onSelectCategory(cat);
                  onClose();
                }}
              />
            </div>
          ) : viewMode === 'cards' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {policies.map((p) => {
                const isCurrent = p.id === currentSelectedCategory;
                return (
                  <div
                    key={p.id}
                    className={`p-3.5 rounded-lg border flex flex-col justify-between ${
                      isCurrent
                        ? 'bg-[#FFF1F2] dark:bg-[#3B0D14] border-[#A90010] dark:border-[#FF6B78]'
                        : 'bg-[#F8FAFC] dark:bg-[#161F2E] border-[#E2E8F0] dark:border-[#263244]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h4 className="text-sm font-semibold leading-tight">{p.name}</h4>
                        {!p.allowReturn && (
                          <span className="text-[10px] font-bold bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2] px-1.5 py-0.5 rounded font-mono shrink-0">
                            K.NHẬP
                          </span>
                        )}
                      </div>

                      <div className="text-xs font-semibold text-[#065F46] dark:text-[#A7F3D0] mb-2.5">
                        Bao test: {p.testPeriodNote || `${p.testDays} ngày`}
                      </div>

                      <div className="py-2 border-y border-[#E2E8F0] dark:border-[#263244] text-xs space-y-1 mb-2.5 font-mono tabular-nums">
                        <div className="flex justify-between">
                          <span className="text-[#475569] dark:text-[#94A3B8]">Trong test (M/C):</span>
                          <strong className="text-[#BA1A1A] dark:text-[#FCA5A5]">
                            {p.feeInTestNew !== null ? `-${p.feeInTestNew}%` : 'K'} /{' '}
                            {p.feeInTestUsed !== null ? `-${p.feeInTestUsed}%` : 'K'}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#475569] dark:text-[#94A3B8]">Sau test (M/C):</span>
                          <strong className="text-[#BA1A1A] dark:text-[#FCA5A5]">
                            {p.feeAfterTestNew === 'negotiated'
                              ? 'TT'
                              : p.feeAfterTestNew !== null
                              ? `-${p.feeAfterTestNew}%`
                              : 'K'}{' '}
                            /{' '}
                            {p.feeAfterTestUsed === 'negotiated'
                              ? 'TT'
                              : p.feeAfterTestUsed !== null
                              ? `-${p.feeAfterTestUsed}%`
                              : 'K'}
                          </strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#475569] dark:text-[#94A3B8]">Tháng tiếp:</span>
                          <strong>+{p.feeSubsequentMonthNew || 0}%/th</strong>
                        </div>
                      </div>

                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] mb-3 line-clamp-2">
                        {p.specialNote}
                      </p>
                    </div>

                    {p.allowReturn && onSelectCategory && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCategory(p.id);
                          onClose();
                        }}
                        className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isCurrent
                            ? 'bg-[#D70018] text-white'
                            : 'bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] hover:border-[#A90010] dark:hover:border-[#FF6B78]'
                        }`}
                      >
                        {isCurrent ? 'Đang sử dụng' : 'Chọn nhóm này'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#263244]">
              <table className="w-full text-xs text-left border-collapse min-w-[680px]">
                <thead>
                  <tr className="border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#475569] dark:text-[#94A3B8] font-semibold">
                    <th className="p-3">Nhóm hàng</th>
                    <th className="p-3 text-center">Bao test</th>
                    <th className="p-3 text-center">Trong test (M/C)</th>
                    <th className="p-3 text-center">Sau test (M/C)</th>
                    <th className="p-3 text-center">Tháng tiếp</th>
                    <th className="p-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#263244]">
                  {policies.map((p) => (
                    <tr key={p.id} className="hover:bg-[#F8FAFC] dark:hover:bg-[#161F2E]">
                      <td className="p-3 font-semibold">{p.name}</td>
                      <td className="p-3 text-center font-mono tabular-nums">
                        {p.testDays > 0 ? `${p.testDays}N` : '—'}
                      </td>
                      <td className="p-3 text-center font-mono tabular-nums font-semibold text-[#BA1A1A] dark:text-[#FCA5A5]">
                        {p.feeInTestNew !== null ? `-${p.feeInTestNew}%` : 'K'} /{' '}
                        {p.feeInTestUsed !== null ? `-${p.feeInTestUsed}%` : 'K'}
                      </td>
                      <td className="p-3 text-center font-mono tabular-nums font-semibold text-[#BA1A1A] dark:text-[#FCA5A5]">
                        {p.feeAfterTestNew === 'negotiated'
                          ? 'Thỏa thuận'
                          : p.feeAfterTestNew !== null
                          ? `-${p.feeAfterTestNew}%`
                          : 'K'}{' '}
                        /{' '}
                        {p.feeAfterTestUsed === 'negotiated'
                          ? 'Thỏa thuận'
                          : p.feeAfterTestUsed !== null
                          ? `-${p.feeAfterTestUsed}%`
                          : 'K'}
                      </td>
                      <td className="p-3 text-center font-mono tabular-nums">
                        +{p.feeSubsequentMonthNew || 0}%/th
                      </td>
                      <td className="p-3 text-right">
                        {p.allowReturn && onSelectCategory ? (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectCategory(p.id);
                              onClose();
                            }}
                            className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                              p.id === currentSelectedCategory
                                ? 'bg-[#D70018] text-white'
                                : 'bg-[#F1F5F9] dark:bg-[#232F42] hover:bg-[#E2E8F0] dark:hover:bg-[#2C3A50]'
                            }`}
                          >
                            {p.id === currentSelectedCategory ? 'Đang chọn' : 'Chọn'}
                          </button>
                        ) : (
                          <span className="bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2] font-bold text-[10px] px-1.5 py-0.5 rounded font-mono">
                            K.NHẬP
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
