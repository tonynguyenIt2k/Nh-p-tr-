import { POLICY_DATABASE } from '../data/policyData';
import { CalculationInputs, CalculationResult, DeductionStep } from '../types';

export function calculateBuybackPrice(inputs: CalculationInputs): CalculationResult {
  const policy = POLICY_DATABASE[inputs.category];
  const now = new Date(inputs.returnDate || new Date().toISOString().split('T')[0]);
  const pDate = new Date(inputs.purchaseDate || new Date().toISOString().split('T')[0]);
  
  // Calculate difference in days
  const diffTime = Math.max(0, now.getTime() - pDate.getTime());
  const daysUsed = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  const testPeriodLimit = policy?.testDays || 30;
  const isInTestPeriod = daysUsed <= testPeriodLimit;
  
  // Calculate months passed
  // Within 30 days (day 0-30) is month 1 (trong bao test)
  // Day 31-60 is month 2 (tháng thứ 1 sau bao test)
  // Day 61-90 is month 3 (tháng thứ 2 sau bao test - 1 tháng lũy tiến), etc.
  const monthsPassed = Math.max(1, Math.ceil(Math.max(1, daysUsed) / 30));
  // additionalMonths là số tháng lũy tiến từ tháng thứ 3 trở đi
  const additionalMonths = Math.max(0, monthsPassed - 2);

  // Determine base price
  let basePrice = 0;
  let basePriceType = 'Giá mua hóa đơn';
  
  if (inputs.priceBasis === 'purchase_price') {
    basePrice = inputs.purchasePrice;
    basePriceType = 'Giá mua hóa đơn';
  } else if (inputs.priceBasis === 'current_price') {
    basePrice = inputs.currentMarketPrice;
    basePriceType = 'Giá bán hiện tại';
  } else if (inputs.priceBasis === 'min_of_both') {
    if (inputs.purchasePrice > 0 && inputs.currentMarketPrice > 0) {
      basePrice = Math.min(inputs.purchasePrice, inputs.currentMarketPrice);
      basePriceType = `Giá thấp hơn (${basePrice === inputs.purchasePrice ? 'Giá mua' : 'Giá hiện tại'})`;
    } else {
      basePrice = inputs.purchasePrice || inputs.currentMarketPrice;
      basePriceType = inputs.purchasePrice ? 'Giá mua hóa đơn' : 'Giá bán hiện tại';
    }
  } else {
    basePrice = inputs.currentMarketPrice || inputs.purchasePrice;
    basePriceType = 'Giá cơ sở';
  }

  const steps: DeductionStep[] = [];

  // Check general eligibility
  if (!policy.allowReturn) {
    return {
      isEligible: false,
      isNegotiated: false,
      ineligibleReason: `Nhóm "${policy.name}" thuộc danh mục không nhập lại theo quy chế.`,
      daysUsed,
      isInTestPeriod,
      testPeriodLimit,
      monthsPassed,
      additionalMonths,
      basePrice,
      basePriceType,
      policyBaseFeePercent: 0,
      policyBaseFeeAmount: 0,
      monthlyDepreciationPercent: 0,
      monthlyDepreciationAmount: 0,
      missingBoxPercent: 0,
      missingBoxAmount: 0,
      missingAccessoriesPercent: 0,
      missingAccessoriesAmount: 0,
      cosmeticDeductionPercent: 0,
      cosmeticDeductionAmount: 0,
      batteryDeductionAmount: 0,
      repairCostAmount: 0,
      expectedProfitMarginAmount: 0,
      bhmrAdjustmentAmount: 0,
      totalDeductionAmount: 0,
      totalDeductionPercent: 100,
      finalBuybackPrice: 0,
      retentionRatePercent: 0,
      steps: [],
      calculatedAt: new Date().toISOString(),
    };
  }

  // Check: KH bán lại <= 30 ngày nhưng không đủ điều kiện nhập trả
  if (inputs.isIneligible30Days) {
    return {
      isEligible: false,
      isNegotiated: false,
      ineligibleReason: `Máy bán lại ≤ ${testPeriodLimit} ngày nhưng không đủ điều kiện nhập trả (cấn móp, ngấm nước, mất serial...). Chuyển sang Thu Cũ Đổi Mới.`,
      daysUsed,
      isInTestPeriod,
      testPeriodLimit,
      monthsPassed,
      additionalMonths,
      basePrice,
      basePriceType,
      policyBaseFeePercent: 0,
      policyBaseFeeAmount: 0,
      monthlyDepreciationPercent: 0,
      monthlyDepreciationAmount: 0,
      missingBoxPercent: 0,
      missingBoxAmount: 0,
      missingAccessoriesPercent: 0,
      missingAccessoriesAmount: 0,
      cosmeticDeductionPercent: 0,
      cosmeticDeductionAmount: 0,
      batteryDeductionAmount: 0,
      repairCostAmount: 0,
      expectedProfitMarginAmount: 0,
      bhmrAdjustmentAmount: 0,
      totalDeductionAmount: 0,
      totalDeductionPercent: 100,
      finalBuybackPrice: 0,
      retentionRatePercent: 0,
      steps: [],
      calculatedAt: new Date().toISOString(),
    };
  }

  // Check condition eligibility
  if (inputs.conditionAtPurchase === 'used' && isInTestPeriod && policy.feeInTestUsed === null) {
    return {
      isEligible: false,
      isNegotiated: false,
      ineligibleReason: `Nhóm "${policy.name}" hàng cũ không nhập lại trong bao test.`,
      daysUsed,
      isInTestPeriod,
      testPeriodLimit,
      monthsPassed,
      additionalMonths,
      basePrice,
      basePriceType,
      policyBaseFeePercent: 0,
      policyBaseFeeAmount: 0,
      monthlyDepreciationPercent: 0,
      monthlyDepreciationAmount: 0,
      missingBoxPercent: 0,
      missingBoxAmount: 0,
      missingAccessoriesPercent: 0,
      missingAccessoriesAmount: 0,
      cosmeticDeductionPercent: 0,
      cosmeticDeductionAmount: 0,
      batteryDeductionAmount: 0,
      repairCostAmount: 0,
      expectedProfitMarginAmount: 0,
      bhmrAdjustmentAmount: 0,
      totalDeductionAmount: 0,
      totalDeductionPercent: 100,
      finalBuybackPrice: 0,
      retentionRatePercent: 0,
      steps: [],
      calculatedAt: new Date().toISOString(),
    };
  }

  // Check after test period eligibility
  if (!isInTestPeriod) {
    const feeAfter = inputs.conditionAtPurchase === 'new' ? policy.feeAfterTestNew : policy.feeAfterTestUsed;
    if (feeAfter === null) {
      return {
        isEligible: false,
        isNegotiated: false,
        ineligibleReason: `Đã qua bao test (${daysUsed}/${testPeriodLimit} ngày). Nhóm "${policy.name}" không nhập lại sau bao test.`,
        daysUsed,
        isInTestPeriod,
        testPeriodLimit,
        monthsPassed,
        additionalMonths,
        basePrice,
        basePriceType,
        policyBaseFeePercent: 0,
        policyBaseFeeAmount: 0,
        monthlyDepreciationPercent: 0,
        monthlyDepreciationAmount: 0,
        missingBoxPercent: 0,
        missingBoxAmount: 0,
        missingAccessoriesPercent: 0,
        missingAccessoriesAmount: 0,
        cosmeticDeductionPercent: 0,
        cosmeticDeductionAmount: 0,
        batteryDeductionAmount: 0,
        repairCostAmount: 0,
        expectedProfitMarginAmount: 0,
        bhmrAdjustmentAmount: 0,
        totalDeductionAmount: 0,
        totalDeductionPercent: 100,
        finalBuybackPrice: 0,
        retentionRatePercent: 0,
        steps: [],
        calculatedAt: new Date().toISOString(),
      };
    }

    if (feeAfter === 'negotiated') {
      return {
        isEligible: true,
        isNegotiated: true,
        ineligibleReason: `Đã qua bao test (${daysUsed} ngày). Thu mua theo giá thỏa thuận tại cửa hàng.`,
        daysUsed,
        isInTestPeriod,
        testPeriodLimit,
        monthsPassed,
        additionalMonths,
        basePrice,
        basePriceType,
        policyBaseFeePercent: 0,
        policyBaseFeeAmount: 0,
        monthlyDepreciationPercent: 0,
        monthlyDepreciationAmount: 0,
        missingBoxPercent: 0,
        missingBoxAmount: 0,
        missingAccessoriesPercent: 0,
        missingAccessoriesAmount: 0,
        cosmeticDeductionPercent: 0,
        cosmeticDeductionAmount: 0,
        batteryDeductionAmount: 0,
        repairCostAmount: 0,
        expectedProfitMarginAmount: 0,
        bhmrAdjustmentAmount: 0,
        totalDeductionAmount: 0,
        totalDeductionPercent: 0,
        finalBuybackPrice: 0,
        retentionRatePercent: 0,
        steps: [],
        calculatedAt: new Date().toISOString(),
      };
    }
  }

  // Kịch bản BHMR & CellphoneS Logic
  const bhmrScenario = inputs.bhmrScenario || 'none';
  const bhmrPrice = inputs.bhmrPrice || 0;
  const bhmrUpgradePrice = inputs.bhmrUpgradePrice || 0;

  // Với kịch bản BHMR tặng kèm:
  // "Giá nhập lại = (Giá SEP + Giá BHMR) - Phí nhập trả"
  // Cơ sở tính giá bao gồm Giá máy + Giá trị gói BHMR tặng kèm
  if ((bhmrScenario === 'gift' || bhmrScenario === 'gift_and_upgrade') && bhmrPrice > 0) {
    basePrice = basePrice + bhmrPrice;
    basePriceType = `${basePriceType} + BHMR tặng (${formatVND(bhmrPrice)})`;
  }

  // Base price step
  steps.push({
    name: 'Giá cơ sở',
    description: basePriceType,
    amount: basePrice,
    type: 'base',
  });

  // Calculate Policy Base Fee %
  const feeInTest = (inputs.conditionAtPurchase === 'new' ? policy.feeInTestNew : policy.feeInTestUsed) || 0;
  const feeAfter = (inputs.conditionAtPurchase === 'new' ? policy.feeAfterTestNew : policy.feeAfterTestUsed) as number || 0;

  let policyBaseFeePercent = 0;
  let policyFeeNote = '';

  if (isInTestPeriod) {
    policyBaseFeePercent = feeInTest;
    policyFeeNote = `Trong bao test (${daysUsed}/${testPeriodLimit} ngày · ${feeInTest}%)`;
  } else {
    policyBaseFeePercent = feeInTest + feeAfter;
    policyFeeNote = `Sau bao test (${feeInTest}% + ${feeAfter}% = ${policyBaseFeePercent}%)`;
  }

  const policyBaseFeeAmount = Math.round((basePrice * policyBaseFeePercent) / 100);
  steps.push({
    name: 'Phí nhập trả',
    description: policyFeeNote,
    percent: policyBaseFeePercent,
    amount: policyBaseFeeAmount,
    type: 'policy_fee',
  });

  // Calculate Subsequent Months Depreciation
  let monthlyDepreciationPercent = 0;
  let monthlyDepreciationAmount = 0;

  if (!isInTestPeriod && additionalMonths > 0) {
    const ratePerMonth = (inputs.conditionAtPurchase === 'new' ? policy.feeSubsequentMonthNew : policy.feeSubsequentMonthUsed) || 0;
    monthlyDepreciationPercent = additionalMonths * ratePerMonth;
    monthlyDepreciationAmount = Math.round((basePrice * monthlyDepreciationPercent) / 100);
    
    if (monthlyDepreciationPercent > 0) {
      steps.push({
        name: 'Khấu hao tháng',
        description: `${additionalMonths} tháng × ${ratePerMonth}%/tháng (${daysUsed} ngày)`,
        percent: monthlyDepreciationPercent,
        amount: monthlyDepreciationAmount,
        type: 'time_depreciation',
      });
    }
  }

  // Missing Box Fee
  let missingBoxPercent = 0;
  let missingBoxAmount = 0;
  if (!inputs.hasOriginalBox && policy.missingBoxFee > 0) {
    missingBoxPercent = policy.missingBoxFee;
    missingBoxAmount = Math.round((basePrice * missingBoxPercent) / 100);
    steps.push({
      name: 'Thiếu vỏ hộp',
      description: `Nhóm ${policy.shortName}: -${missingBoxPercent}%`,
      percent: missingBoxPercent,
      amount: missingBoxAmount,
      type: 'accessory',
    });
  }

  // Missing Accessories Fee
  let missingAccessoriesPercent = 0;
  let missingAccessoriesAmount = 0;
  if (inputs.missingAccessoriesCount > 0 && policy.missingAccessoryFeePerItem > 0) {
    missingAccessoriesPercent = inputs.missingAccessoriesCount * policy.missingAccessoryFeePerItem;
    missingAccessoriesAmount = Math.round((basePrice * missingAccessoriesPercent) / 100);
    const accListStr = inputs.missingAccessoriesList.length > 0 ? ` (${inputs.missingAccessoriesList.join(', ')})` : '';
    steps.push({
      name: 'Thiếu phụ kiện',
      description: `${inputs.missingAccessoriesCount} món × ${policy.missingAccessoryFeePerItem}%${accListStr}`,
      percent: missingAccessoriesPercent,
      amount: missingAccessoriesAmount,
      type: 'accessory',
    });
  }

  // Cosmetic Grade Deduction
  let cosmeticDeductionPercent = inputs.cosmeticDeductionPercent || 0;
  let cosmeticDeductionAmount = Math.round((basePrice * cosmeticDeductionPercent) / 100);
  if (cosmeticDeductionPercent > 0) {
    steps.push({
      name: 'Khấu trừ ngoại hình',
      description: `Mức trừ ${cosmeticDeductionPercent}%`,
      percent: cosmeticDeductionPercent,
      amount: cosmeticDeductionAmount,
      type: 'cosmetic',
    });
  }

  // BHMR Adjustment calculation based on CellphoneS flowchart:
  let bhmrAdjustmentAmount = 0;
  let bhmrRuleApplied = '';
  let bhmrRefundRate = 0;

  if (bhmrScenario === 'paid_refund') {
    if (daysUsed <= 7) {
      bhmrRefundRate = 50;
      bhmrAdjustmentAmount = Math.round(bhmrPrice * 0.5);
      bhmrRuleApplied = '≤7 ngày: Hoàn 50% BHMR';
    } else if (daysUsed <= testPeriodLimit) {
      bhmrRefundRate = 0;
      bhmrAdjustmentAmount = 0;
      bhmrRuleApplied = 'Ngày 8–30: Không hoàn phí BHMR';
    } else {
      bhmrRefundRate = 0;
      bhmrAdjustmentAmount = 0;
      bhmrRuleApplied = 'Sau bao test: Không hoàn phí BHMR';
    }
  } else if (bhmrScenario === 'gift') {
    bhmrRuleApplied = 'BHMR tặng kèm: Gộp vào giá cơ sở';
  } else if (bhmrScenario === 'gift_and_upgrade') {
    if (bhmrUpgradePrice > 0) {
      bhmrRefundRate = 50;
      bhmrAdjustmentAmount = Math.round(bhmrUpgradePrice * 0.5);
      bhmrRuleApplied = 'Hoàn 50% gói nâng cấp BHMR';
    } else {
      bhmrRuleApplied = 'BHMR tặng kèm: Gộp vào giá cơ sở';
    }
  } else if (bhmrScenario === 'exchange_different_device') {
    bhmrRefundRate = 100;
    bhmrAdjustmentAmount = Math.round(bhmrPrice);
    bhmrRuleApplied = 'Đổi máy khác: Hoàn 100% BHMR';
  }

  if (bhmrAdjustmentAmount > 0) {
    steps.push({
      name: 'Hoàn trả BHMR',
      description: bhmrRuleApplied,
      amount: bhmrAdjustmentAmount,
      type: 'bhmr',
    });
  }

  // S-Buyback
  let isSBuybackApplied = false;
  if (inputs.hasSBuyback) {
    isSBuybackApplied = true;
    const rate = inputs.sBuybackRatePercent || 70;
    const sBuybackAmount = Math.round((inputs.purchasePrice * rate) / 100);
    steps.push({
      name: 'Gói S-Buyback',
      description: `Cam kết thu mua ${rate}% (${formatVND(sBuybackAmount)})`,
      percent: rate,
      amount: sBuybackAmount,
      type: 'sbuyback',
    });
  }

  // VAT Company notice
  if (inputs.isCompanyVat) {
    steps.push({
      name: 'VAT Công ty',
      description: 'Xử lý hóa đơn GTGT trả hàng theo quy định CPS',
      amount: 0,
      type: 'special_notice',
    });
  }

  // Different Region notice
  if (inputs.isDifferentRegion) {
    steps.push({
      name: 'Bán Trái Miền',
      description: 'Kiểm định ngoại vùng & điều phối kho Bắc ⇄ Nam',
      amount: 0,
      type: 'special_notice',
    });
  }

  // Total deductions strictly according to official policy
  const totalDeductionAmount =
    policyBaseFeeAmount +
    monthlyDepreciationAmount +
    missingBoxAmount +
    missingAccessoriesAmount +
    cosmeticDeductionAmount;

  // Final buyback price (rounded to thousand VND)
  const rawFinal = Math.max(0, basePrice - totalDeductionAmount + bhmrAdjustmentAmount);
  const finalBuybackPrice = Math.floor(rawFinal / 1000) * 1000;
  const totalDeductionPercent = basePrice > 0 ? Math.min(100, Math.round(((basePrice - finalBuybackPrice) / basePrice) * 100)) : 0;
  const retentionRatePercent = basePrice > 0 ? Math.max(0, Math.round((finalBuybackPrice / basePrice) * 100)) : 0;

  steps.push({
    name: 'Giá nhập trả',
    description: 'Làm tròn nghìn đồng · Đã gồm BHMR',
    amount: finalBuybackPrice,
    type: 'final',
  });

  return {
    isEligible: true,
    isNegotiated: false,
    daysUsed,
    isInTestPeriod,
    testPeriodLimit,
    monthsPassed,
    additionalMonths,
    basePrice,
    basePriceType,
    policyBaseFeePercent,
    policyBaseFeeAmount,
    monthlyDepreciationPercent,
    monthlyDepreciationAmount,
    missingBoxPercent,
    missingBoxAmount,
    missingAccessoriesPercent,
    missingAccessoriesAmount,
    cosmeticDeductionPercent,
    cosmeticDeductionAmount,
    batteryDeductionAmount: 0,
    repairCostAmount: 0,
    expectedProfitMarginAmount: 0,
    bhmrAdjustmentAmount,
    bhmrRuleApplied,
    bhmrRefundRate,
    isSBuybackApplied,
    isCompanyVatNotice: Boolean(inputs.isCompanyVat),
    isDifferentRegionNotice: Boolean(inputs.isDifferentRegion),
    totalDeductionAmount,
    totalDeductionPercent,
    finalBuybackPrice,
    retentionRatePercent,
    steps,
    calculatedAt: new Date().toISOString(),
  };
}

export function formatVND(amount: number): string {
  if (isNaN(amount) || amount === null || amount === undefined) return '0 ₫';
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
}

export function formatShortVND(amount: number): string {
  if (amount >= 1_000_000_000) {
    return (amount / 1_000_000_000).toFixed(2) + ' tỷ';
  }
  if (amount >= 1_000_000) {
    return (amount / 1_000_000).toFixed(2) + ' tr';
  }
  if (amount >= 1_000) {
    return (amount / 1_000).toFixed(0) + ' k';
  }
  return formatVND(amount);
}
