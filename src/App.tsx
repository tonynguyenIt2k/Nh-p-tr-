import React, { useState, useEffect } from 'react';
import { Navbar, WorkspaceTab } from './components/Navbar';
import { CalculatorForm } from './components/CalculatorForm';
import { CalculationResultCard } from './components/CalculationResultCard';
import { PolicyReferenceModal } from './components/PolicyReferenceModal';
import { HistoryDrawer } from './components/HistoryDrawer';
import { ReceiptModal } from './components/ReceiptModal';
import { QuickCompareTab } from './components/QuickCompareTab';
import { OfficialPolicyTable } from './components/OfficialPolicyTable';
import { CalculationInputs, HistoryItem, ProductType } from './types';
import { calculateBuybackPrice, formatVND } from './utils/calculator';
import { generateShortFormulaSummary } from './utils/shortSummary';
import { parseSmartDate, parseSmartPrice } from './utils/pasteParser';
import { classifyProductFromText } from './utils/productClassifier';
import { Calculator, Copy, Check, X } from 'lucide-react';

const getTodayString = () => new Date().toISOString().split('T')[0];

const INITIAL_INPUTS: CalculationInputs = {
  category: 'iphone_ipad',
  conditionAtPurchase: 'new',
  purchaseDate: '',
  returnDate: getTodayString(),
  purchasePrice: 0,
  currentMarketPrice: 0,
  priceBasis: 'min_of_both',
  cosmeticGrade: 'like_new',
  cosmeticDeductionPercent: 0,
  hasOriginalBox: true,
  missingAccessoriesCount: 0,
  missingAccessoriesList: [],
  batteryHealthPercent: 100,
  batteryDeductionAmount: 0,
  customRepairCost: 0,
  expectedProfitMarginPercent: 0,
  productName: '',
  customerName: '',
  customerPhone: '',
  productSerial: '',
  staffNotes: '',
  bhmrScenario: 'none',
  bhmrPrice: 0,
  bhmrUpgradePrice: 0,
  hasSBuyback: false,
  sBuybackRatePercent: 70,
  isIneligible30Days: false,
  isCompanyVat: false,
  isDifferentRegion: false,
  exchangeProductPrice: 0,
  exchangeProductName: '',
};

export default function App() {
  const [inputs, setInputs] = useState<CalculationInputs>(INITIAL_INPUTS);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem('buyback_calc_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('calculator');
  const [isPolicyOpen, setIsPolicyOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [isInvoicePasteOpen, setIsInvoicePasteOpen] = useState(false);
  const [invoicePasteText, setInvoicePasteText] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [mobileCopied, setMobileCopied] = useState(false);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2200);
  };

  useEffect(() => {
    try {
      localStorage.setItem('buyback_calc_history', JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  const result = calculateBuybackPrice(inputs);

  const handleSaveToHistory = () => {
    const newItem: HistoryItem = {
      id: `calc_${Date.now()}`,
      timestamp: Date.now(),
      inputs: { ...inputs },
      result: { ...result },
    };
    setHistory((prev) => [newItem, ...prev.slice(0, 49)]);
    showToast('Đã lưu vào lịch sử định giá');
  };

  const handleSelectHistory = (item: HistoryItem) => {
    setInputs(item.inputs);
    setActiveTab('calculator');
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Đã xóa toàn bộ lịch sử');
  };

  const handleDeleteHistoryItem = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApplyInvoicePaste = () => {
    const raw = invoicePasteText.trim();
    if (!raw) return;

    const updates: Partial<CalculationInputs> = {};
    const classified = classifyProductFromText(raw, inputs.purchasePrice);

    if (classified.cleanProductName) {
      updates.productName = classified.cleanProductName;
    }
    if (classified.category) {
      updates.category = classified.category;
      updates.missingAccessoriesList = [];
      updates.missingAccessoriesCount = 0;
      updates.hasOriginalBox = true;
    }
    if (classified.condition) {
      updates.conditionAtPurchase = classified.condition;
    }

    const dateMatch = raw.match(/\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}/);
    if (dateMatch) {
      const parsedDate = parseSmartDate(dateMatch[0]);
      if (parsedDate) updates.purchaseDate = parsedDate;
    } else if (classified.detectedDate) {
      updates.purchaseDate = classified.detectedDate;
    }

    // Match monetary value (at least 6 digits with optional separators or "tr/triệu")
    const priceMatch = raw.match(/(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?\s*(?:tr|triệu|trieu)|\d{6,9})/i);
    if (priceMatch) {
      const parsedPrice = parseSmartPrice(priceMatch[0]);
      if (parsedPrice && parsedPrice > 0) updates.purchasePrice = parsedPrice;
    } else if (classified.detectedPrice) {
      updates.purchasePrice = classified.detectedPrice;
    }

    if (Object.keys(updates).length > 0) {
      setInputs((prev) => ({ ...prev, ...updates }));
      setIsInvoicePasteOpen(false);
      setInvoicePasteText('');
      showToast(
        classified.matchedLabel
          ? `Đã điền & phân loại: ${classified.matchedLabel}`
          : 'Đã trích xuất dữ liệu từ hóa đơn'
      );
    } else {
      showToast('Chưa tìm thấy thông tin hợp lệ');
    }
  };

  const hasInputData = Boolean(inputs.purchaseDate) && result.basePrice > 0;

  const handleMobileCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!hasInputData || !result.isEligible || result.isNegotiated) {
      scrollToResult();
      return;
    }
    const shortFormula = generateShortFormulaSummary(inputs, result);
    navigator.clipboard.writeText(shortFormula).catch(() => {});
    setMobileCopied(true);
    showToast('Đã sao chép công thức nhanh');
    setTimeout(() => setMobileCopied(false), 2000);
  };

  const handleReset = () => {
    setInputs({
      ...INITIAL_INPUTS,
      returnDate: getTodayString(),
    });
    showToast('Đã xóa dữ liệu nhập');
  };

  const scrollToResult = () => {
    const el = document.getElementById('calculation-result-panel');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F5F8] text-[#0F172A] dark:bg-[#0B1018] dark:text-[#F1F5F9] antialiased transition-colors duration-120 pb-24 lg:pb-0">
      {/* Top POS Header with integrated tabs */}
      <Navbar
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onOpenInvoicePaste={() => setIsInvoicePasteOpen(true)}
        onOpenPolicy={() => setIsPolicyOpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onReset={handleReset}
        historyCount={history.length}
      />

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-5 py-3.5 sm:py-4">
        {activeTab === 'calculator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            {/* Left Column (~62% -> 7/12): 5 Input Blocks */}
            <div className="lg:col-span-7">
              <CalculatorForm
                inputs={inputs}
                onChange={setInputs}
                onSelectCategory={(cat: ProductType) => setInputs({ ...inputs, category: cat })}
              />
            </div>

            {/* Right Column (~38% -> 5/12): Sticky Valuation Hero Panel */}
            <aside className="lg:col-span-5 lg:sticky lg:top-[72px] lg:self-start">
              <CalculationResultCard
                inputs={inputs}
                result={result}
                onChangeInputs={setInputs}
                onSaveToHistory={handleSaveToHistory}
                onOpenReceipt={() => setIsReceiptOpen(true)}
              />
            </aside>
          </div>
        )}

        {activeTab === 'matrix' && (
          <QuickCompareTab
            inputs={inputs}
            onSelectCategory={(cat: ProductType) => {
              setInputs({ ...inputs, category: cat });
              setActiveTab('calculator');
            }}
          />
        )}

        {activeTab === 'policy_table' && (
          <article className="rounded-xl bg-white dark:bg-[#111824] border border-[#E2E8F0] dark:border-[#263244] p-4 sm:p-5 shadow-xs">
            <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 mb-4 border-b border-[#E2E8F0] dark:border-[#263244]">
              <div>
                <h2 className="font-headline text-base font-bold text-[#0F172A] dark:text-[#F1F5F9]">
                  Bảng Phí Khấu Hao &amp; Quy Chế Nhập Trả
                </h2>
                <p className="text-xs text-[#475569] dark:text-[#94A3B8] mt-0.5">
                  Chọn trực tiếp một nhóm hàng để áp dụng vào bảng tính.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('calculator')}
                className="inline-flex items-center justify-center gap-1.5 min-h-9 px-3.5 py-1.5 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white text-[13px] font-semibold transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
              >
                <Calculator className="w-4 h-4" />
                <span>Tính giá</span>
              </button>
            </header>

            <OfficialPolicyTable
              currentCategory={inputs.category}
              onSelectCategory={(cat: ProductType) => {
                setInputs({ ...inputs, category: cat });
                setActiveTab('calculator');
              }}
              isInteractive={true}
            />
          </article>
        )}
      </main>

      {/* Sticky Bottom Summary Bar (Mobile 1-hand POS Bar) */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#111824] border-t border-[#E2E8F0] dark:border-[#263244] px-4 py-2.5 shadow-lg">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1 cursor-pointer" onClick={scrollToResult}>
            <div className="flex items-center gap-1.5 text-xs text-[#475569] dark:text-[#94A3B8]">
              <span>Giá nhập trả đề xuất</span>
              {hasInputData && result.isEligible && !result.isNegotiated && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-[#15803D] dark:text-[#A7F3D0] tabular-nums">
                    {result.retentionRatePercent}%
                  </span>
                </>
              )}
            </div>
            <div
              className={`font-display text-2xl font-extrabold tabular-nums truncate leading-tight ${
                !hasInputData && result.isEligible
                  ? 'text-[#94A3B8] dark:text-[#64748B]'
                  : result.isEligible && !result.isNegotiated
                  ? 'text-[#0F172A] dark:text-[#F1F5F9]'
                  : result.isNegotiated
                  ? 'text-[#B45309] dark:text-[#FDE68A]'
                  : 'text-[#BA1A1A] dark:text-[#FCA5A5]'
              }`}
            >
              {!hasInputData && result.isEligible
                ? '—'
                : result.isEligible && !result.isNegotiated
                ? formatVND(result.finalBuybackPrice)
                : result.isNegotiated
                ? 'Thỏa thuận'
                : 'Không nhập'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={scrollToResult}
              className="min-h-10 px-3 rounded-lg border border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E] text-[#0F172A] dark:text-[#F1F5F9] text-[13px] font-semibold cursor-pointer whitespace-nowrap"
            >
              Chi tiết
            </button>
            <button
              type="button"
              onClick={handleMobileCopy}
              disabled={!hasInputData}
              className="min-h-10 px-4 rounded-lg bg-[#D70018] hover:bg-[#A90010] disabled:opacity-45 disabled:cursor-not-allowed text-white text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-120"
            >
              {mobileCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{mobileCopied ? 'Đã chép' : 'Sao chép'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* POS Invoice Quick Paste Modal */}
      {isInvoicePasteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
          onClick={() => setIsInvoicePasteOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#263244] shadow-xl overflow-hidden"
          >
            <header className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#263244]">
              <h2 className="font-headline text-base font-bold">Dán nhanh thông tin hóa đơn POS</h2>
              <button
                type="button"
                onClick={() => setIsInvoicePasteOpen(false)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </header>
            <div className="p-4 flex flex-col gap-3">
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                Dán đoạn văn bản từ đơn hàng POS (chứa ngày mua DD/MM/YYYY và giá tiền) để tự động điền vào bảng tính.
              </p>
              <textarea
                rows={4}
                autoFocus
                value={invoicePasteText}
                onChange={(e) => setInvoicePasteText(e.target.value)}
                placeholder="VD: iPhone 16 Pro Max 256GB - Ngày mua: 21/10/2026 - Giá HĐ: 26.990.000đ"
                className="w-full p-3 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-xs font-mono text-[#0F172A] dark:text-[#F1F5F9] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
              />
            </div>
            <footer className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E]">
              <button
                type="button"
                onClick={() => setIsInvoicePasteOpen(false)}
                className="min-h-9 px-4 py-1.5 rounded-lg border border-[#E2E8F0] dark:border-[#263244] text-[13px] font-semibold text-[#0F172A] dark:text-[#F1F5F9] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleApplyInvoicePaste}
                className="min-h-9 px-4 py-1.5 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white text-[13px] font-semibold cursor-pointer"
              >
                Phân tích &amp; Điền
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Modals & Drawers */}
      <PolicyReferenceModal
        isOpen={isPolicyOpen}
        onClose={() => setIsPolicyOpen(false)}
        currentSelectedCategory={inputs.category}
        onSelectCategory={(cat) => {
          setInputs({ ...inputs, category: cat });
          setActiveTab('calculator');
        }}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectHistory={handleSelectHistory}
        onClearHistory={handleClearHistory}
        onDeleteHistoryItem={handleDeleteHistoryItem}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => setIsReceiptOpen(false)}
        inputs={inputs}
        result={result}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-20 lg:bottom-5 right-4 sm:right-5 z-50 px-4 py-2.5 rounded-lg bg-[#0F172A] dark:bg-[#F1F5F9] text-white dark:text-[#0B1018] shadow-lg text-[13px] font-semibold">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
