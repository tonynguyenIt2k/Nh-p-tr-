import React, { useState, useRef } from 'react';
import {
  Smartphone,
  Tablet,
  Laptop,
  Headphones,
  Watch,
  Tv,
  Monitor,
  ShieldCheck,
  Package,
  ChevronsUpDown,
  ClipboardCheck,
  X,
  Search,
  Check,
} from 'lucide-react';
import { CalculationInputs, ProductType } from '../types';
import { POLICY_DATABASE } from '../data/policyData';
import { formatVND } from '../utils/calculator';
import { useTheme } from '../context/ThemeContext';
import { SmartDateInput } from './SmartDateInput';
import { QuickPasteModal } from './QuickPasteModal';
import { BhmrPolicySection } from './BhmrPolicySection';
import { parseSmartPrice } from '../utils/pasteParser';
import { classifyProductFromText } from '../utils/productClassifier';

interface CalculatorFormProps {
  inputs: CalculationInputs;
  onChange: (inputs: CalculationInputs) => void;
  onSelectCategory?: (category: ProductType) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Smartphone: <Smartphone className="w-4 h-4" />,
  Tablet: <Tablet className="w-4 h-4" />,
  Laptop: <Laptop className="w-4 h-4" />,
  Headphones: <Headphones className="w-4 h-4" />,
  Watch: <Watch className="w-4 h-4" />,
  Tv: <Tv className="w-4 h-4" />,
  Monitor: <Monitor className="w-4 h-4" />,
  ShieldCheck: <ShieldCheck className="w-4 h-4" />,
  Package: <Package className="w-4 h-4" />,
};

export const CalculatorForm: React.FC<CalculatorFormProps> = ({
  inputs,
  onChange,
}) => {
  const { isDark } = useTheme();
  const selectedPolicy = POLICY_DATABASE[inputs.category];
  const purchasePriceInputRef = useRef<HTMLInputElement>(null);
  const currentPriceInputRef = useRef<HTMLInputElement>(null);
  const [pastePriceNotice, setPastePriceNotice] = useState<string | null>(null);
  const [productDetectStatus, setProductDetectStatus] = useState<{
    matched: boolean;
    message: string;
  } | null>(null);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');

  const [pasteModalConfig, setPasteModalConfig] = useState<{
    isOpen: boolean;
    type: 'date' | 'price' | 'product';
    title: string;
    fieldLabel: string;
    targetField: 'purchaseDate' | 'returnDate' | 'purchasePrice' | 'currentMarketPrice' | 'productName';
  }>({
    isOpen: false,
    type: 'date',
    title: '',
    fieldLabel: '',
    targetField: 'purchaseDate',
  });

  const todayStr = new Date().toISOString().split('T')[0];

  const hasPurchaseDate = Boolean(inputs.purchaseDate);
  const purchaseDateObj = hasPurchaseDate ? new Date(inputs.purchaseDate) : null;
  const isValidPurchaseDate = Boolean(purchaseDateObj && !isNaN(purchaseDateObj.getTime()));
  const returnDateObj = new Date(inputs.returnDate || todayStr);
  const isReturnBeforePurchase = Boolean(
    isValidPurchaseDate && purchaseDateObj && returnDateObj.getTime() < purchaseDateObj.getTime()
  );
  const diffTime =
    isValidPurchaseDate && purchaseDateObj
      ? Math.max(0, returnDateObj.getTime() - purchaseDateObj.getTime())
      : 0;
  const diffDays = isValidPurchaseDate ? Math.floor(diffTime / (1000 * 60 * 60 * 24)) : 0;
  const monthsPassed = Math.max(1, Math.ceil(Math.max(1, diffDays) / 30));
  const isInTest = diffDays <= selectedPolicy.testDays;

  const templateAccessories = selectedPolicy.templateAccessories || ['Củ sạc chính hãng', 'Cáp sạc zin'];

  const effectiveBasePrice =
    inputs.priceBasis === 'purchase_price'
      ? inputs.purchasePrice
      : inputs.priceBasis === 'current_price'
      ? inputs.currentMarketPrice
      : inputs.purchasePrice > 0 && inputs.currentMarketPrice > 0
      ? Math.min(inputs.purchasePrice, inputs.currentMarketPrice)
      : inputs.purchasePrice || inputs.currentMarketPrice;

  const handlePastePrice = (rawText: string, field: 'purchasePrice' | 'currentMarketPrice') => {
    const num = parseSmartPrice(rawText);
    if (num && num > 0) {
      onChange({
        ...inputs,
        [field]: num,
      });
      setPastePriceNotice(`Đã dán: ${formatVND(num)}`);
      setTimeout(() => setPastePriceNotice(null), 3000);
    }
  };

  const handleTriggerPasteDate = (targetField: 'purchaseDate' | 'returnDate') => {
    setPasteModalConfig({
      isOpen: true,
      type: 'date',
      title: targetField === 'purchaseDate' ? 'Dán Ngày Mua' : 'Dán Ngày Nhập Trả',
      fieldLabel: targetField === 'purchaseDate' ? 'Ngày mua trên hóa đơn' : 'Ngày thẩm định nhập trả',
      targetField,
    });
  };

  const handleTriggerPastePrice = async (targetField: 'purchasePrice' | 'currentMarketPrice') => {
    try {
      if (navigator?.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const num = parseSmartPrice(text);
          if (num && num > 0) {
            onChange({
              ...inputs,
              [targetField]: num,
            });
            setPastePriceNotice(`Đã dán: ${formatVND(num)}`);
            setTimeout(() => setPastePriceNotice(null), 3000);
            return;
          }
        }
      }
    } catch {
      // Permission blocked by iframe or browser
    }

    setPasteModalConfig({
      isOpen: true,
      type: 'price',
      title: targetField === 'purchasePrice' ? 'Dán Giá Mua' : 'Dán Giá Hiện Tại',
      fieldLabel: targetField === 'purchasePrice' ? 'Giá mua trên hóa đơn' : 'Giá bán hiện tại',
      targetField,
    });
  };

  const applyProductAutoDetect = (rawText: string, isPasteAction: boolean = false) => {
    const trimmed = rawText.trim();
    if (!trimmed) {
      setProductDetectStatus(null);
      onChange({ ...inputs, productName: '' });
      return;
    }

    const res = classifyProductFromText(rawText, inputs.purchasePrice);
    const next: CalculationInputs = {
      ...inputs,
      productName: isPasteAction ? res.cleanProductName : rawText,
    };

    if (res.category && res.category !== inputs.category) {
      next.category = res.category;
      next.missingAccessoriesList = [];
      next.missingAccessoriesCount = 0;
      next.hasOriginalBox = true;
    }
    if (res.condition) {
      next.conditionAtPurchase = res.condition;
    }
    if (isPasteAction && res.detectedDate) {
      next.purchaseDate = res.detectedDate;
    }
    if (isPasteAction && res.detectedPrice) {
      next.purchasePrice = res.detectedPrice;
    }

    onChange(next);

    if (res.matchedLabel) {
      const details: string[] = [res.matchedLabel];
      if (res.condition === 'used') details.push('Hàng cũ');
      else if (res.condition === 'new') details.push('Hàng mới');
      if (isPasteAction && res.detectedPrice) details.push(formatVND(res.detectedPrice));
      setProductDetectStatus({
        matched: true,
        message: `Tự phân loại: ${details.join(' · ')}`,
      });
    } else {
      setProductDetectStatus({
        matched: false,
        message: 'Chưa nhận diện được nhóm hàng — chọn thủ công bên dưới',
      });
    }
  };

  const handleTriggerPasteProduct = async () => {
    try {
      if (navigator?.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text && text.trim()) {
          applyProductAutoDetect(text, true);
          return;
        }
      }
    } catch {
      // Clipboard blocked in iframe
    }

    setPasteModalConfig({
      isOpen: true,
      type: 'product',
      title: 'Dán Tên Sản Phẩm / Hóa Đơn',
      fieldLabel: 'Tự động nhận diện nhóm hàng, tình trạng mới/cũ, ngày & giá (nếu có)',
      targetField: 'productName',
    });
  };

  const handleCategoryChange = (cat: ProductType) => {
    onChange({
      ...inputs,
      category: cat,
      missingAccessoriesList: [],
      missingAccessoriesCount: 0,
      hasOriginalBox: true,
    });
  };

  const handleAccessoryToggle = (accName: string) => {
    let updatedList = [...inputs.missingAccessoriesList];
    if (updatedList.includes(accName)) {
      updatedList = updatedList.filter((item) => item !== accName);
    } else {
      updatedList.push(accName);
    }
    onChange({
      ...inputs,
      missingAccessoriesList: updatedList,
      missingAccessoriesCount: updatedList.length,
    });
  };

  const adjustPurchasePrice = (delta: number) => {
    const newPrice = Math.max(0, (inputs.purchasePrice || 0) + delta);
    onChange({ ...inputs, purchasePrice: newPrice });
  };

  const filteredPolicies = Object.values(POLICY_DATABASE).filter((policy) => {
    if (!categorySearchQuery.trim()) return true;
    const q = categorySearchQuery.toLowerCase().trim();
    return (
      policy.name.toLowerCase().includes(q) ||
      policy.shortName.toLowerCase().includes(q) ||
      policy.id.toLowerCase().includes(q)
    );
  });

  const feeTestLabel =
    inputs.conditionAtPurchase === 'new'
      ? selectedPolicy.feeInTestNew !== null
        ? `${selectedPolicy.feeInTestNew}%`
        : 'K.nhập'
      : selectedPolicy.feeInTestUsed !== null
      ? `${selectedPolicy.feeInTestUsed}%`
      : 'K.nhập';

  const nextMonthLabel =
    selectedPolicy.feeSubsequentMonthNew !== null
      ? `+${selectedPolicy.feeSubsequentMonthNew}%/th`
      : selectedPolicy.feeAfterTestNew === 'negotiated'
      ? 'Thỏa thuận'
      : 'K.nhập';

  const missingTotalCount = (!inputs.hasOriginalBox ? 1 : 0) + inputs.missingAccessoriesCount;
  const missingTotalPct =
    (!inputs.hasOriginalBox ? selectedPolicy.missingBoxFee : 0) +
    inputs.missingAccessoriesCount * selectedPolicy.missingAccessoryFeePerItem;

  return (
    <div className="flex flex-col gap-3.5">
      {/* BLOCK 01: Nhóm sản phẩm & Tình trạng mua */}
      <article
        id="section-category"
        className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
      >
        <header className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums font-semibold text-[#A90010] dark:text-[#FF6B78]">
              01
            </span>
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Nhóm sản phẩm &amp; Tình trạng mua
            </h2>
          </div>
          <span className="text-xs font-semibold tabular-nums text-[#065F46] dark:text-[#A7F3D0]">
            {selectedPolicy.testDays > 0 ? `Bao test ${selectedPolicy.testDays} ngày` : 'Theo quy chế'}
          </span>
        </header>

        {/* Paste / Type Product to Auto-Classify */}
        <div className="mb-3 flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="input-product-name"
              className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]"
            >
              Sản phẩm (dán để tự phân loại)
            </label>
            {inputs.productName && (
              <button
                type="button"
                onClick={() => {
                  setProductDetectStatus(null);
                  onChange({ ...inputs, productName: '' });
                }}
                className="text-xs font-medium text-[#64748B] hover:text-[#A90010] dark:hover:text-[#FF6B78] cursor-pointer"
              >
                Xóa
              </button>
            )}
          </div>
          <div className="relative flex items-center">
            <input
              id="input-product-name"
              type="text"
              value={inputs.productName || ''}
              onChange={(e) => applyProductAutoDetect(e.target.value, false)}
              onPaste={(e) => {
                const pasted = e.clipboardData?.getData('text');
                if (pasted && pasted.trim()) {
                  e.preventDefault();
                  applyProductAutoDetect(pasted, true);
                }
              }}
              placeholder="VD: iPhone 16 Pro Max 256GB, MacBook Air M3 cũ, AirPods Pro 2..."
              className="w-full min-h-10 pl-3 pr-14 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
            />
            <button
              type="button"
              onClick={handleTriggerPasteProduct}
              title="Dán tên sản phẩm để tự phân loại"
              className="absolute right-1.5 px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:text-[#A90010] dark:hover:text-[#FF6B78] text-xs font-semibold transition-colors cursor-pointer active:scale-95"
            >
              Dán
            </button>
          </div>
          {productDetectStatus && inputs.productName && (
            <div
              className={`flex items-center gap-1.5 text-xs font-medium ${
                productDetectStatus.matched
                  ? 'text-[#15803D] dark:text-[#A7F3D0]'
                  : 'text-[#B45309] dark:text-[#FDE68A]'
              }`}
            >
              {productDetectStatus.matched && <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />}
              <span>{productDetectStatus.message}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          {/* Category Picker Trigger */}
          <div className="sm:col-span-8 flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              Nhóm hàng hóa
            </span>
            <button
              id="category-selector-trigger"
              type="button"
              onClick={() => setIsCategoryModalOpen(true)}
              className="w-full min-h-10 px-3 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] hover:border-[#A90010] dark:hover:border-[#FF6B78] flex items-center justify-between gap-2 text-left transition-colors duration-120 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    {selectedPolicy.name}
                  </span>
                  {!selectedPolicy.allowReturn && (
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2] shrink-0">
                      K.NHẬP
                    </span>
                  )}
                </div>
                <span className="block text-xs tabular-nums text-[#475569] dark:text-[#94A3B8] truncate mt-0.5">
                  Phí test {feeTestLabel} · Tháng tiếp {nextMonthLabel} · Hộp -{selectedPolicy.missingBoxFee}% · PK -{selectedPolicy.missingAccessoryFeePerItem}%
                </span>
              </div>
              <ChevronsUpDown className="w-4 h-4 text-[#64748B] shrink-0" />
            </button>
          </div>

          {/* Condition Toggle: Mới / Cũ */}
          <div className="sm:col-span-4 flex flex-col gap-1.5">
            <span className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]">
              Tình trạng mua
            </span>
            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] gap-1">
              <button
                type="button"
                onClick={() => onChange({ ...inputs, conditionAtPurchase: 'new' })}
                className={`min-h-8 rounded-md text-[13px] font-semibold transition-colors duration-120 cursor-pointer ${
                  inputs.conditionAtPurchase === 'new'
                    ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                Mới
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...inputs, conditionAtPurchase: 'used' })}
                className={`min-h-8 rounded-md text-[13px] font-semibold transition-colors duration-120 cursor-pointer ${
                  inputs.conditionAtPurchase === 'used'
                    ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                    : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
                }`}
              >
                Cũ
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Category Selection Modal */}
      {isCategoryModalOpen && (
        <div
          id="category-modal-backdrop"
          onClick={() => setIsCategoryModalOpen(false)}
          className="fixed inset-0 z-50 bg-[#0F172A]/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
        >
          <div
            id="category-modal-content"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl border border-[#E2E8F0] dark:border-[#263244] bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] shadow-xl overflow-hidden my-auto max-h-[88vh] flex flex-col"
          >
            <header className="px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#263244] flex items-center justify-between gap-3">
              <h3 className="font-headline text-base font-bold">Chọn nhóm sản phẩm</h3>
              <button
                type="button"
                onClick={() => setIsCategoryModalOpen(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
                aria-label="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </header>

            <div className="p-3.5 border-b border-[#E2E8F0] dark:border-[#263244]">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 absolute left-3 text-[#64748B] pointer-events-none" />
                <input
                  type="search"
                  autoFocus
                  value={categorySearchQuery}
                  onChange={(e) => setCategorySearchQuery(e.target.value)}
                  placeholder="Tìm nhóm hàng (VD: iPhone, Laptop, Âm thanh)..."
                  className="w-full min-h-10 pl-9 pr-3 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
                />
              </div>
            </div>

            <div className="p-3.5 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {filteredPolicies.map((policy) => {
                  const isSelected = inputs.category === policy.id;
                  const icon = CATEGORY_ICONS[policy.iconName] || <Smartphone className="w-4 h-4" />;
                  const isNotAllowed = !policy.allowReturn;

                  return (
                    <button
                      key={policy.id}
                      id={`modal-cat-btn-${policy.id}`}
                      type="button"
                      onClick={() => {
                        handleCategoryChange(policy.id);
                        setIsCategoryModalOpen(false);
                        setCategorySearchQuery('');
                      }}
                      className={`flex flex-col items-start p-3 rounded-lg border text-left transition-colors cursor-pointer justify-between min-h-[80px] ${
                        isSelected
                          ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14]'
                          : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] hover:border-[#A90010] dark:hover:border-[#FF6B78]'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1.5">
                        <span
                          className={`p-1.5 rounded-md ${
                            isSelected
                              ? 'bg-[#D70018] text-white'
                              : 'bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1]'
                          }`}
                        >
                          {icon}
                        </span>
                        {isNotAllowed ? (
                          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] dark:bg-[#7F1D1D] text-[#991B1B] dark:text-[#FEE2E2]">
                            K.NHẬP
                          </span>
                        ) : isSelected ? (
                          <span className="text-[11px] font-semibold text-[#A90010] dark:text-[#FF6B78]">
                            Đang chọn
                          </span>
                        ) : null}
                      </div>
                      <div className="w-full">
                        <div className="text-xs font-semibold truncate text-[#0F172A] dark:text-[#F1F5F9]">
                          {policy.shortName}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-[#475569] dark:text-[#94A3B8] mt-0.5">
                          {!policy.allowReturn
                            ? 'Không nhập lại'
                            : `Bao test ${policy.testDays}N · -${policy.feeInTestNew}%`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {filteredPolicies.length === 0 && (
                <div className="py-10 text-center text-sm text-[#475569] dark:text-[#94A3B8]">
                  Không tìm thấy nhóm hàng phù hợp
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BLOCK 02: Thời gian sử dụng */}
      <article
        id="section-dates"
        className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
      >
        <header className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums font-semibold text-[#A90010] dark:text-[#FF6B78]">
              02
            </span>
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Thời gian sử dụng
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs tabular-nums font-semibold">
            {isValidPurchaseDate ? (
              <>
                <span className="text-[#0F172A] dark:text-[#F1F5F9]">
                  Đã dùng: {diffDays} ngày
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-[#475569]">·</span>
                <span
                  className={
                    isInTest
                      ? 'text-[#065F46] dark:text-[#A7F3D0]'
                      : 'text-[#92400E] dark:text-[#FDE68A]'
                  }
                >
                  {isInTest ? 'Trong bao test' : `Tháng thứ ${monthsPassed}`}
                </span>
              </>
            ) : (
              <span className="text-[#64748B] dark:text-[#94A3B8] font-normal">
                Chưa nhập ngày mua
              </span>
            )}
          </div>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <SmartDateInput
            id="input-purchase-date"
            label="Ngày mua hóa đơn"
            required
            value={inputs.purchaseDate}
            onChange={(iso) => onChange({ ...inputs, purchaseDate: iso })}
            isDark={isDark}
            icon="calendar"
            onOpenPasteModal={() => handleTriggerPasteDate('purchaseDate')}
          />

          <SmartDateInput
            id="input-return-date"
            label="Ngày nhập trả"
            required
            value={inputs.returnDate || todayStr}
            onChange={(iso) => onChange({ ...inputs, returnDate: iso })}
            isDark={isDark}
            icon="clock"
            showTodayReset={true}
            isToday={inputs.returnDate === todayStr || !inputs.returnDate}
            onResetToday={() => onChange({ ...inputs, returnDate: todayStr })}
            warningMessage={isReturnBeforePurchase ? 'Ngày nhập trả đang trước ngày mua' : undefined}
            onOpenPasteModal={() => handleTriggerPasteDate('returnDate')}
          />
        </div>

        {/* Quick Date Milestone Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#475569] dark:text-[#94A3B8] mr-1">Mốc nhanh:</span>
          {[
            { label: 'Hôm nay (0N)', days: 0 },
            { label: '7 ngày', days: 7 },
            { label: '15 ngày', days: 15 },
            { label: '30 ngày', days: 30 },
            { label: '45 ngày', days: 45 },
            { label: '90 ngày', days: 90 },
            { label: '180 ngày', days: 180 },
          ].map((preset) => {
            const isSelected = isValidPurchaseDate && diffDays === preset.days;
            return (
              <button
                key={preset.days}
                type="button"
                onClick={() => {
                  const base = inputs.returnDate ? new Date(inputs.returnDate) : new Date();
                  const d = new Date(base);
                  d.setDate(d.getDate() - preset.days);
                  onChange({
                    ...inputs,
                    purchaseDate: d.toISOString().split('T')[0],
                  });
                }}
                className={`px-2.5 py-1 rounded-md text-xs tabular-nums transition-colors duration-120 cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#9F1239] dark:text-[#FDA4AF] font-semibold'
                    : 'bg-[#F1F5F9] dark:bg-[#1B2536] hover:bg-[#E2E8F0] dark:hover:bg-[#232F42] text-[#0F172A] dark:text-[#F1F5F9]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </article>

      {/* BLOCK 03: Giá hóa đơn, Giá hiện tại & Giá cơ sở */}
      <article
        id="section-pricing"
        className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
      >
        <header className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums font-semibold text-[#A90010] dark:text-[#FF6B78]">
              03
            </span>
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Giá hóa đơn, Giá hiện tại &amp; Giá cơ sở
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-[#475569] dark:text-[#94A3B8]">
            {effectiveBasePrice > 0 ? `Cơ sở: ${formatVND(effectiveBasePrice)}` : 'Chưa nhập giá'}
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          {/* Giá mua hóa đơn (1 Dán button inside) */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="input-purchase-price"
              className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]"
            >
              Giá mua hóa đơn (đ) <span className="text-[#D70018] dark:text-[#FF6B78]">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                id="input-purchase-price"
                type="number"
                ref={purchasePriceInputRef}
                inputMode="numeric"
                step="50000"
                min="0"
                value={inputs.purchasePrice || ''}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData('text');
                  if (pasted) {
                    e.preventDefault();
                    handlePastePrice(pasted, 'purchasePrice');
                  }
                }}
                onChange={(e) => onChange({ ...inputs, purchasePrice: Number(e.target.value) })}
                placeholder="VD: 25000000"
                className="w-full min-h-10 pl-3 pr-14 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
              />
              <button
                type="button"
                onClick={() => handleTriggerPastePrice('purchasePrice')}
                title="Dán giá mua"
                className="absolute right-1.5 px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:text-[#A90010] dark:hover:text-[#FF6B78] text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                Dán
              </button>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {inputs.purchasePrice > 0 ? formatVND(inputs.purchasePrice) : '—'}
              </span>
              <div className="flex gap-1">
                {[
                  { label: '+1tr', action: () => adjustPurchasePrice(1000000) },
                  { label: '15tr', action: () => onChange({ ...inputs, purchasePrice: 15000000 }) },
                  { label: '25tr', action: () => onChange({ ...inputs, purchasePrice: 25000000 }) },
                  { label: '35tr', action: () => onChange({ ...inputs, purchasePrice: 35000000 }) },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={btn.action}
                    className="px-2 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#1B2536] hover:bg-[#E2E8F0] dark:hover:bg-[#232F42] text-[11px] font-mono text-[#475569] dark:text-[#CBD5E1] cursor-pointer"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Giá bán hiện tại (1 Dán button inside) */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="input-current-price"
              className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]"
            >
              Giá bán hiện tại (đ)
            </label>
            <div className="relative flex items-center">
              <input
                id="input-current-price"
                type="number"
                ref={currentPriceInputRef}
                inputMode="numeric"
                step="50000"
                min="0"
                value={inputs.currentMarketPrice || ''}
                onPaste={(e) => {
                  const pasted = e.clipboardData?.getData('text');
                  if (pasted) {
                    e.preventDefault();
                    handlePastePrice(pasted, 'currentMarketPrice');
                  }
                }}
                onChange={(e) => onChange({ ...inputs, currentMarketPrice: Number(e.target.value) })}
                placeholder="VD: 22500000"
                className="w-full min-h-10 pl-3 pr-14 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
              />
              <button
                type="button"
                onClick={() => handleTriggerPastePrice('currentMarketPrice')}
                title="Dán giá hiện tại"
                className="absolute right-1.5 px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:text-[#A90010] dark:hover:text-[#FF6B78] text-xs font-semibold transition-colors cursor-pointer active:scale-95"
              >
                Dán
              </button>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                {inputs.currentMarketPrice > 0 ? formatVND(inputs.currentMarketPrice) : '—'}
              </span>
              <button
                type="button"
                onClick={() => onChange({ ...inputs, currentMarketPrice: inputs.purchasePrice })}
                className="px-2 py-0.5 rounded bg-[#F1F5F9] dark:bg-[#1B2536] hover:bg-[#E2E8F0] dark:hover:bg-[#232F42] text-[11px] font-mono font-semibold text-[#A90010] dark:text-[#FF6B78] cursor-pointer"
              >
                = Giá mua
              </button>
            </div>
          </div>
        </div>

        {pastePriceNotice && (
          <div className="mb-2.5 flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#A7F3D0]">
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{pastePriceNotice}</span>
          </div>
        )}

        {/* Base Price Segmented Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2.5 border-t border-[#E2E8F0] dark:border-[#263244]">
          <span className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8] shrink-0">
            Chọn giá cơ sở:
          </span>
          <div className="grid grid-cols-3 flex-1 p-1 rounded-lg bg-[#F1F5F9] dark:bg-[#1B2536] border border-[#E2E8F0] dark:border-[#263244] gap-1">
            <button
              id="basis-min"
              type="button"
              onClick={() => onChange({ ...inputs, priceBasis: 'min_of_both' })}
              className={`min-h-8 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                inputs.priceBasis === 'min_of_both'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Giá thấp hơn (Min)
            </button>
            <button
              id="basis-purchase"
              type="button"
              onClick={() => onChange({ ...inputs, priceBasis: 'purchase_price' })}
              className={`min-h-8 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                inputs.priceBasis === 'purchase_price'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Giá hóa đơn
            </button>
            <button
              id="basis-current"
              type="button"
              onClick={() => onChange({ ...inputs, priceBasis: 'current_price' })}
              className={`min-h-8 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                inputs.priceBasis === 'current_price'
                  ? 'bg-white dark:bg-[#232F42] text-[#A90010] dark:text-[#FF6B78] shadow-xs'
                  : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-[#F1F5F9]'
              }`}
            >
              Giá hiện tại
            </button>
          </div>
        </div>
      </article>

      {/* BLOCK 04: BHMR & Kịch bản nhập trả */}
      <BhmrPolicySection
        inputs={inputs}
        onChange={onChange}
        daysUsed={diffDays}
        testDays={selectedPolicy.testDays}
      />

      {/* BLOCK 05: Vỏ hộp & Phụ kiện thiếu */}
      <article
        id="section-accessories"
        className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 shadow-xs transition-colors"
      >
        <header className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-[#E2E8F0] dark:border-[#263244]">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs tabular-nums font-semibold text-[#A90010] dark:text-[#FF6B78]">
              05
            </span>
            <h2 className="text-sm font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
              Vỏ hộp &amp; Phụ kiện thiếu
            </h2>
          </div>
          <span
            className={`text-xs font-mono tabular-nums font-semibold ${
              missingTotalCount > 0
                ? 'text-[#BA1A1A] dark:text-[#FCA5A5]'
                : 'text-[#475569] dark:text-[#94A3B8]'
            }`}
          >
            {missingTotalCount === 0
              ? 'Đủ hộp & phụ kiện (0%)'
              : `Thiếu ${missingTotalCount} mục (-${missingTotalPct}%)`}
          </span>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Thiếu vỏ hộp */}
          <button
            id="box-lost"
            type="button"
            onClick={() => onChange({ ...inputs, hasOriginalBox: !inputs.hasOriginalBox })}
            className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors min-h-10 text-left ${
              !inputs.hasOriginalBox
                ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14]'
                : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] hover:border-[#64748B]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                  !inputs.hasOriginalBox
                    ? 'bg-[#D70018] border-[#D70018] text-white'
                    : 'border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111824]'
                }`}
              >
                {!inputs.hasOriginalBox && <Check className="w-3 h-3" />}
              </span>
              <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                Thiếu vỏ hộp
              </span>
            </div>
            <span className="font-mono text-xs tabular-nums font-semibold text-[#BA1A1A] dark:text-[#FCA5A5] shrink-0">
              -{selectedPolicy.missingBoxFee}%
            </span>
          </button>

          {/* Phụ kiện thiếu từ chính sách nhóm hàng */}
          {templateAccessories.map((accName) => {
            const isMissing = inputs.missingAccessoriesList.includes(accName);
            return (
              <button
                key={accName}
                type="button"
                onClick={() => handleAccessoryToggle(accName)}
                className={`flex items-center justify-between gap-2 p-2.5 rounded-lg border cursor-pointer transition-colors min-h-10 text-left ${
                  isMissing
                    ? 'border-[#A90010] dark:border-[#FF6B78] bg-[#FFF1F2] dark:bg-[#3B0D14]'
                    : 'border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] hover:border-[#64748B]'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                      isMissing
                        ? 'bg-[#D70018] border-[#D70018] text-white'
                        : 'border-[#CBD5E1] dark:border-[#475569] bg-white dark:bg-[#111824]'
                    }`}
                  >
                    {isMissing && <Check className="w-3 h-3" />}
                  </span>
                  <span className="text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] truncate">
                    {accName}
                  </span>
                </div>
                <span className="font-mono text-xs tabular-nums font-semibold text-[#BA1A1A] dark:text-[#FCA5A5] shrink-0">
                  -{selectedPolicy.missingAccessoryFeePerItem}%
                </span>
              </button>
            );
          })}
        </div>
      </article>

      {/* Quick Paste Fallback Modal */}
      <QuickPasteModal
        isOpen={pasteModalConfig.isOpen}
        onClose={() => setPasteModalConfig((prev) => ({ ...prev, isOpen: false }))}
        type={pasteModalConfig.type}
        title={pasteModalConfig.title}
        fieldLabel={pasteModalConfig.fieldLabel}
        isDark={isDark}
        onApplyDate={(isoDate) => {
          if (pasteModalConfig.targetField === 'purchaseDate' || pasteModalConfig.targetField === 'returnDate') {
            onChange({
              ...inputs,
              [pasteModalConfig.targetField]: isoDate,
            });
          }
        }}
        onApplyPrice={(price) => {
          if (pasteModalConfig.targetField === 'purchasePrice' || pasteModalConfig.targetField === 'currentMarketPrice') {
            onChange({
              ...inputs,
              [pasteModalConfig.targetField]: price,
            });
          }
        }}
        onApplyProduct={(rawText) => {
          applyProductAutoDetect(rawText, true);
        }}
      />
    </div>
  );
};
