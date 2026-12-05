import { CalculationInputs, CalculationResult } from '../types';
import { formatVND } from './calculator';

// Chuyển tên phụ kiện thành slug ngắn gọn (vd: "Củ sạc chính hãng" -> "cusac", "Cáp sạc" -> "capsac")
function slugifyAccessoryName(name: string): string {
  const normalized = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  if (normalized.includes('cu sac') || normalized.includes('adapter') || normalized.includes('sac')) {
    return 'cusac';
  }
  if (normalized.includes('cap sac') || normalized.includes('day sac') || normalized.includes('cap')) {
    return 'capsac';
  }
  if (normalized.includes('tai nghe') || normalized.includes('earphone')) {
    return 'tainghe';
  }
  if (normalized.includes('but') || normalized.includes('pen') || normalized.includes('pencil')) {
    return 'but';
  }
  if (normalized.includes('phim') || normalized.includes('keyboard')) {
    return 'banphim';
  }
  if (normalized.includes('chuot') || normalized.includes('mouse')) {
    return 'chuot';
  }
  if (normalized.includes('hop') || normalized.includes('box')) {
    return 'hop';
  }
  return normalized.replace(/[^a-z0-9]/g, '').slice(0, 10) || 'phukien';
}

// Định dạng số tiền kiểu ngắn gọn đồng nhất đơn vị (vd: 5.400.000 -> "5.400", 1.080.000 -> "1.080")
function formatCompactMoney(amount: number, useThousandsScale: boolean): string {
  if (useThousandsScale) {
    const inThousand = amount / 1_000;
    return inThousand.toLocaleString('vi-VN', {
      maximumFractionDigits: inThousand % 1 === 0 ? 0 : 1,
    });
  }
  return amount.toLocaleString('vi-VN');
}

/**
 * Tạo chuỗi tóm tắt ngắn gọn:
 * vd: bao test : 5.400 -20%(1.080) = 4.320
 * hoặc khi sau bao test: sau bao test (2th) : 25.000 -25%(6.250) = 18.750
 */
export function generateShortFormulaSummary(
  inputs: CalculationInputs,
  result: CalculationResult
): string {
  if (!result.isEligible) {
    return `K.nhap: ${result.ineligibleReason || 'Khong ho tro nhap tra'}`;
  }

  if (result.isNegotiated) {
    return `Thoa thuan: Gia co so ${formatVND(result.basePrice)} (Sau bao test can tham dinh truc tiep)`;
  }

  const periodLabel = result.isInTestPeriod
    ? 'bao test'
    : `sau bao test (${result.monthsPassed}th)`;

  const useThousandsScale = result.basePrice >= 1_000_000 && result.basePrice % 1_000 === 0;
  const basePriceFormatted = formatCompactMoney(result.basePrice, useThousandsScale);
  const finalPriceFormatted = formatCompactMoney(result.finalBuybackPrice, useThousandsScale);

  const deductions: string[] = [];

  // 1. Phí chính sách theo thời gian (hiển thị giá trị tiền tương ứng trong ngoặc)
  if (result.isInTestPeriod) {
    if (result.policyBaseFeePercent > 0) {
      const feeValueFormatted = formatCompactMoney(result.policyBaseFeeAmount, useThousandsScale);
      deductions.push(`-${result.policyBaseFeePercent}%(${feeValueFormatted})`);
    }
  } else {
    const totalTimePercent = result.policyBaseFeePercent + result.monthlyDepreciationPercent;
    const totalTimeAmount = result.policyBaseFeeAmount + result.monthlyDepreciationAmount;
    if (totalTimePercent > 0) {
      const feeValueFormatted = formatCompactMoney(totalTimeAmount, useThousandsScale);
      deductions.push(`-${totalTimePercent}%(${feeValueFormatted})`);
    }
  }

  // 2. Trừ vỏ hộp nếu thiếu
  if (!inputs.hasOriginalBox && result.missingBoxPercent > 0) {
    deductions.push(`-${result.missingBoxPercent}%(hop)`);
  }

  // 3. Trừ từng phụ kiện thiếu
  if (inputs.missingAccessoriesList && inputs.missingAccessoriesList.length > 0) {
    const count = inputs.missingAccessoriesList.length;
    const feePerItem = count > 0 && result.missingAccessoriesPercent > 0
      ? Math.round(result.missingAccessoriesPercent / count)
      : 5;

    inputs.missingAccessoriesList.forEach((acc) => {
      const slug = slugifyAccessoryName(acc);
      deductions.push(`-${feePerItem}%(${slug})`);
    });
  } else if (result.missingAccessoriesPercent > 0) {
    deductions.push(`-${result.missingAccessoriesPercent}%(phukien)`);
  }

  // 4. Trừ ngoại hình (nếu có)
  if (result.cosmeticDeductionPercent > 0) {
    deductions.push(`-${result.cosmeticDeductionPercent}%(ngoaihinh)`);
  }

  // 5. Hoàn trả BHMR (nếu có)
  if (result.bhmrAdjustmentAmount > 0) {
    deductions.push(`+${formatCompactMoney(result.bhmrAdjustmentAmount, useThousandsScale)}(BHMR)`);
  }

  const deductionString = deductions.length > 0 ? ` ${deductions.join(' ')} ` : ' ';

  return `${periodLabel} : ${basePriceFormatted}${deductionString}= ${finalPriceFormatted}`;
}
