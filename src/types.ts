export type ProductType =
  | 'iphone_ipad'
  | 'phone_laptop_mac'
  | 'airpods'
  | 'premium_audio'
  | 'smartwatch_general'
  | 'galaxy_watch'
  | 'apple_watch'
  | 'monitor'
  | 'pc_aio_printer'
  | 'acc_under_1m'
  | 'acc_over_1m'
  | 'smarthome'
  | 'tv'
  | 'extended_warranty_cps'
  | 'applecare_samsungcare';

export type ConditionAtPurchase = 'new' | 'used';

export type CosmeticGrade = 'like_new' | 'grade_a' | 'grade_b' | 'grade_c' | 'faulty';

export type PriceCalculationBase = 'purchase_price' | 'current_price' | 'min_of_both' | 'custom_valuation';

// Kịch bản Bảo Hành Mở Rộng (BHMR) theo sơ đồ chính sách CellphoneS
export type BhmrScenario =
  | 'none' // KH chỉ mua máy
  | 'paid_refund' // KH mua máy + BHMR (trả tiền)
  | 'gift' // KH mua máy + BHMR tặng kèm
  | 'gift_and_upgrade' // KH mua máy + BHMR tặng kèm + KH nâng cấp bảo hành
  | 'exchange_different_device'; // KH mua máy -> nhập trả + đổi sang máy khác + bù chênh lệch BHMR

export interface CategoryPolicy {
  id: ProductType;
  name: string;
  shortName: string;
  testDays: number; // e.g., 30 or 15 or 7
  testPeriodNote?: string;
  // Trong thời gian bao test
  feeInTestNew: number | null; // % fee (e.g. 20 for 20%), null means not accepted
  feeInTestUsed: number | null; // % fee (e.g. 15 for 15%), null means not accepted
  // Sau thời gian bao test
  feeAfterTestNew: number | 'negotiated' | null; // % fee, 'negotiated' or null
  feeAfterTestUsed: number | 'negotiated' | null;
  // Phí các tháng tiếp theo
  feeSubsequentMonthNew: number | null; // % per month
  feeSubsequentMonthUsed: number | null;
  // Phí thiếu phụ kiện
  missingBoxFee: number; // %
  missingAccessoryFeePerItem: number; // % per item
  iconName: string;
  allowReturn: boolean;
  specialNote?: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  deductionPercent: number;
  isSelected: boolean;
}

export interface CalculationInputs {
  category: ProductType;
  conditionAtPurchase: ConditionAtPurchase;
  purchaseDate: string;
  returnDate: string;
  purchasePrice: number;
  currentMarketPrice: number;
  priceBasis: PriceCalculationBase;
  cosmeticGrade: CosmeticGrade;
  cosmeticDeductionPercent: number;
  hasOriginalBox: boolean;
  missingAccessoriesCount: number;
  missingAccessoriesList: string[];
  batteryHealthPercent: number;
  batteryDeductionAmount: number;
  customRepairCost: number;
  expectedProfitMarginPercent: number; // e.g. 10%
  customerName?: string;
  customerPhone?: string;
  productSerial?: string;
  productName?: string;
  staffNotes?: string;

  // Thuật toán theo Sơ đồ chính sách BHMR & Nhập trả CellphoneS
  bhmrScenario?: BhmrScenario; // Kịch bản BHMR
  bhmrPrice?: number; // Giá gói BHMR
  bhmrUpgradePrice?: number; // Giá gói BHMR đã nâng cấp
  hasSBuyback?: boolean; // Khách mua kèm gói S-Buyback
  sBuybackRatePercent?: number; // % cam kết của gói S-Buyback
  isIneligible30Days?: boolean; // Bán lại <= 30 ngày nhưng không đủ điều kiện nhập trả
  isCompanyVat?: boolean; // Có xuất hóa đơn VAT công ty
  isDifferentRegion?: boolean; // Bán lại trái miền (Bắc - Nam)

  // Nhập đổi bù chênh sang sản phẩm khác
  exchangeProductPrice?: number;
  exchangeProductName?: string;
}

export interface DeductionStep {
  name: string;
  description: string;
  percent?: number;
  amount: number;
  type: 'base' | 'policy_fee' | 'time_depreciation' | 'accessory' | 'cosmetic' | 'battery' | 'repair' | 'margin' | 'final' | 'bhmr' | 'sbuyback' | 'special_notice';
}

export interface CalculationResult {
  isEligible: boolean;
  isNegotiated: boolean;
  ineligibleReason?: string;
  daysUsed: number;
  isInTestPeriod: boolean;
  testPeriodLimit: number;
  monthsPassed: number;
  additionalMonths: number;
  
  basePrice: number;
  basePriceType: string;
  
  policyBaseFeePercent: number;
  policyBaseFeeAmount: number;
  
  monthlyDepreciationPercent: number;
  monthlyDepreciationAmount: number;
  
  missingBoxPercent: number;
  missingBoxAmount: number;
  
  missingAccessoriesPercent: number;
  missingAccessoriesAmount: number;
  
  cosmeticDeductionPercent: number;
  cosmeticDeductionAmount: number;
  
  batteryDeductionAmount: number;
  repairCostAmount: number;
  expectedProfitMarginAmount: number;

  // BHMR & S-Buyback details
  bhmrAdjustmentAmount: number;
  bhmrRuleApplied?: string;
  bhmrRefundRate?: number;
  isSBuybackApplied?: boolean;
  isCompanyVatNotice?: boolean;
  isDifferentRegionNotice?: boolean;
  
  totalDeductionAmount: number;
  totalDeductionPercent: number;
  
  finalBuybackPrice: number;
  retentionRatePercent: number; // final / base * 100
  
  steps: DeductionStep[];
  calculatedAt: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  inputs: CalculationInputs;
  result: CalculationResult;
}
