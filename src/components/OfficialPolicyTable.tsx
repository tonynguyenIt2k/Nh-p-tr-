import React from 'react';
import { ProductType } from '../types';
import { POLICY_DATABASE } from '../data/policyData';

interface OfficialPolicyTableProps {
  currentCategory?: ProductType;
  onSelectCategory?: (category: ProductType) => void;
  isInteractive?: boolean;
}

export const OfficialPolicyTable: React.FC<OfficialPolicyTableProps> = ({
  currentCategory,
  onSelectCategory,
  isInteractive = true,
}) => {
  const handleRowClick = (cat: ProductType) => {
    if (isInteractive && onSelectCategory) {
      onSelectCategory(cat);
    }
  };

  const policies = Object.values(POLICY_DATABASE);

  return (
    <div className="w-full overflow-x-auto rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111824]">
      <table className="w-full text-xs text-left border-collapse min-w-[840px]">
        <thead>
          <tr className="text-center font-semibold text-[11px] border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#475569] dark:text-[#94A3B8]">
            <th className="p-2.5 text-left border-r border-[#E2E8F0] dark:border-[#263244] min-w-[190px]" rowSpan={2}>
              Nhóm hàng
            </th>
            <th className="p-2.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[100px]" rowSpan={2}>
              Bao test
              <span className="block text-[10px] font-normal opacity-80">(1 đổi 1)</span>
            </th>
            <th className="p-2 border-r border-[#E2E8F0] dark:border-[#263244]" colSpan={2}>
              Trong bao test
            </th>
            <th className="p-2 border-r border-[#E2E8F0] dark:border-[#263244]" colSpan={2}>
              Sau bao test
            </th>
            <th className="p-2.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[100px]" rowSpan={2}>
              Tháng tiếp
            </th>
            <th className="p-2.5 text-left min-w-[140px]" rowSpan={2}>
              Thiếu hộp &amp; PK
            </th>
          </tr>
          <tr className="text-center font-semibold text-[11px] border-b border-[#E2E8F0] dark:border-[#263244] bg-[#F1F5F9] dark:bg-[#1B2536] text-[#475569] dark:text-[#94A3B8]">
            <th className="p-1.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[75px]">Mới</th>
            <th className="p-1.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[75px]">Cũ</th>
            <th className="p-1.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[75px]">Mới</th>
            <th className="p-1.5 border-r border-[#E2E8F0] dark:border-[#263244] min-w-[75px]">Cũ</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-[#E2E8F0] dark:divide-[#263244] text-[#0F172A] dark:text-[#F1F5F9]">
          {policies.map((policy, idx) => {
            const isNotAllowed = !policy.allowReturn;
            const isSelected = currentCategory === policy.id;

            return (
              <tr
                key={policy.id}
                onClick={() => handleRowClick(policy.id)}
                className={`transition-colors ${isInteractive ? 'cursor-pointer' : ''} ${
                  isSelected
                    ? 'bg-[#FFF1F2] dark:bg-[#3B0D14]'
                    : 'hover:bg-[#F8FAFC] dark:hover:bg-[#161F2E]'
                }`}
              >
                <td className="p-2.5 border-r border-[#E2E8F0] dark:border-[#263244]">
                  <div className={`font-semibold ${isSelected ? 'text-[#9F1239] dark:text-[#FDA4AF]' : ''}`}>
                    {idx + 1}. {policy.name}
                  </div>
                  <div className="text-[11px] text-[#475569] dark:text-[#94A3B8]">{policy.specialNote}</div>
                </td>

                <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold">
                  {policy.testDays > 0 ? `${policy.testDays}N` : '—'}
                </td>

                {isNotAllowed ? (
                  <>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244]" colSpan={2}>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2]">
                        K.NHẬP
                      </span>
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244]" colSpan={2}>
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2]">
                        K.NHẬP
                      </span>
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono text-[#94A3B8]">
                      —
                    </td>
                    <td className="p-2.5 text-left text-[#94A3B8]">—</td>
                  </>
                ) : (
                  <>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold">
                      {policy.feeInTestNew !== null ? (
                        <span className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.feeInTestNew}%</span>
                      ) : (
                        <span className="text-[10px] text-[#991B1B] dark:text-[#FCA5A5]">K.NHẬP</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold">
                      {policy.feeInTestUsed !== null ? (
                        <span className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.feeInTestUsed}%</span>
                      ) : (
                        <span className="text-[10px] text-[#991B1B] dark:text-[#FCA5A5]">K.NHẬP</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold">
                      {policy.feeAfterTestNew === 'negotiated' ? (
                        <span className="font-sans text-[11px] font-semibold text-[#B45309] dark:text-[#FDE68A]">
                          Thỏa thuận
                        </span>
                      ) : policy.feeAfterTestNew !== null ? (
                        <span className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.feeAfterTestNew}%</span>
                      ) : (
                        <span className="text-[10px] text-[#991B1B] dark:text-[#FCA5A5]">K.NHẬP</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold">
                      {policy.feeAfterTestUsed === 'negotiated' ? (
                        <span className="font-sans text-[11px] font-semibold text-[#B45309] dark:text-[#FDE68A]">
                          Thỏa thuận
                        </span>
                      ) : policy.feeAfterTestUsed !== null ? (
                        <span className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.feeAfterTestUsed}%</span>
                      ) : (
                        <span className="text-[10px] text-[#991B1B] dark:text-[#FCA5A5]">K.NHẬP</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center border-r border-[#E2E8F0] dark:border-[#263244] font-mono tabular-nums font-semibold text-[#475569] dark:text-[#CBD5E1]">
                      {policy.feeSubsequentMonthNew !== null ? `+${policy.feeSubsequentMonthNew}%/th` : '—'}
                    </td>
                    <td className="p-2.5 text-left font-mono tabular-nums text-[11px]">
                      {policy.missingBoxFee > 0 && (
                        <div>
                          Hộp: <strong className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.missingBoxFee}%</strong>
                        </div>
                      )}
                      {policy.missingAccessoryFeePerItem > 0 && (
                        <div className="text-[#475569] dark:text-[#94A3B8]">
                          PK: <strong className="text-[#BA1A1A] dark:text-[#FCA5A5]">-{policy.missingAccessoryFeePerItem}%</strong>/món
                        </div>
                      )}
                      {policy.missingBoxFee === 0 && policy.missingAccessoryFeePerItem === 0 && (
                        <span className="text-[#94A3B8]">Không trừ</span>
                      )}
                    </td>
                  </>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
