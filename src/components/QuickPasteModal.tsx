import React, { useState, useEffect, useRef } from 'react';
import { X, CheckCircle2, AlertCircle } from 'lucide-react';
import { parseSmartDate, parseSmartPrice, formatDateToVN } from '../utils/pasteParser';
import { classifyProductFromText } from '../utils/productClassifier';
import { formatVND } from '../utils/calculator';

interface QuickPasteModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'date' | 'price' | 'product';
  title: string;
  fieldLabel: string;
  onApplyDate?: (isoDate: string) => void;
  onApplyPrice?: (price: number) => void;
  onApplyProduct?: (rawText: string) => void;
  isDark?: boolean;
}

export const QuickPasteModal: React.FC<QuickPasteModalProps> = ({
  isOpen,
  onClose,
  type,
  title,
  fieldLabel,
  onApplyDate,
  onApplyPrice,
  onApplyProduct,
}) => {
  const [inputText, setInputText] = useState('');
  const [detectedResult, setDetectedResult] = useState<string | number | null>(null);
  const [isValid, setIsValid] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setInputText('');
      setDetectedResult(null);
      setIsValid(false);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 50);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTextChange = (text: string) => {
    setInputText(text);
    if (!text.trim()) {
      setDetectedResult(null);
      setIsValid(false);
      return;
    }

    if (type === 'date') {
      const parsed = parseSmartDate(text);
      if (parsed) {
        setDetectedResult(parsed);
        setIsValid(true);
      } else {
        setDetectedResult(null);
        setIsValid(false);
      }
    } else if (type === 'price') {
      const parsed = parseSmartPrice(text);
      if (parsed && parsed > 0) {
        setDetectedResult(parsed);
        setIsValid(true);
      } else {
        setDetectedResult(null);
        setIsValid(false);
      }
    } else {
      const classified = classifyProductFromText(text);
      const parts: string[] = [];
      if (classified.matchedLabel) parts.push(classified.matchedLabel);
      if (classified.condition === 'used') parts.push('Hàng cũ');
      if (classified.detectedPrice) parts.push(formatVND(classified.detectedPrice));
      setDetectedResult(parts.length > 0 ? parts.join(' · ') : classified.cleanProductName);
      setIsValid(true);
    }
  };

  const handlePasteEvent = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (pasted) {
      e.preventDefault();
      handleTextChange(pasted);
      if (type === 'date') {
        const parsed = parseSmartDate(pasted);
        if (parsed && onApplyDate) {
          setTimeout(() => {
            onApplyDate(parsed);
            onClose();
          }, 220);
        }
      } else if (type === 'price') {
        const parsed = parseSmartPrice(pasted);
        if (parsed && onApplyPrice) {
          setTimeout(() => {
            onApplyPrice(parsed);
            onClose();
          }, 220);
        }
      } else if (type === 'product' && onApplyProduct) {
        setTimeout(() => {
          onApplyProduct(pasted);
          onClose();
        }, 220);
      }
    }
  };

  const handleConfirm = () => {
    if (type === 'date' && detectedResult && typeof detectedResult === 'string' && onApplyDate) {
      onApplyDate(detectedResult);
      onClose();
    } else if (type === 'price' && detectedResult && typeof detectedResult === 'number' && onApplyPrice) {
      onApplyPrice(detectedResult);
      onClose();
    } else if (type === 'product' && inputText.trim() && onApplyProduct) {
      onApplyProduct(inputText.trim());
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isValid) {
      e.preventDefault();
      handleConfirm();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#263244] shadow-xl overflow-hidden">
        <header className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E8F0] dark:border-[#263244]">
          <div>
            <h3 className="font-headline text-base font-bold">{title}</h3>
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{fieldLabel}</p>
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

        <div className="p-4 space-y-3">
          <div>
            <label className="text-xs font-semibold mb-1.5 flex items-center justify-between text-[#475569] dark:text-[#94A3B8]">
              <span>Nhấn Ctrl+V hoặc dán vào đây</span>
              <span className="font-normal">Tự động nhận diện</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              value={inputText}
              onChange={(e) => handleTextChange(e.target.value)}
              onPaste={handlePasteEvent}
              onKeyDown={handleKeyDown}
              placeholder={
                type === 'date'
                  ? 'VD: 29/09/2026 hoặc 29-09-2026'
                  : type === 'price'
                  ? 'VD: 25.000.000 hoặc 25 triệu'
                  : 'VD: iPhone 16 Pro Max 256GB cũ, AirPods Pro 2...'
              }
              className="w-full min-h-10 px-3 py-2 text-sm font-mono tabular-nums font-semibold rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78]"
            />
          </div>

          {inputText && (
            <div
              className={`px-3 py-2.5 rounded-lg border text-xs flex items-center justify-between gap-2 ${
                isValid
                  ? 'bg-[#ECFDF5] dark:bg-[#064E3B] border-[#15803D]/30 text-[#065F46] dark:text-[#A7F3D0]'
                  : 'bg-[#FEF2F2] dark:bg-[#450A0A] border-[#BA1A1A]/30 text-[#991B1B] dark:text-[#FECACA]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {isValid ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span className="truncate">
                  {isValid ? (
                    <>
                      Nhận diện:{' '}
                      <strong className="font-mono font-bold tabular-nums">
                        {type === 'date' && typeof detectedResult === 'string'
                          ? formatDateToVN(detectedResult)
                          : type === 'price' && typeof detectedResult === 'number'
                          ? formatVND(detectedResult)
                          : String(detectedResult || '')}
                      </strong>
                    </>
                  ) : (
                    'Định dạng chưa hợp lệ'
                  )}
                </span>
              </div>
              {isValid && <span className="font-semibold shrink-0">Hợp lệ</span>}
            </div>
          )}

          {type === 'date' && (
            <div>
              <span className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8] block mb-1.5">
                Chọn nhanh
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Hôm nay', days: 0 },
                  { label: 'Hôm qua', days: 1 },
                  { label: '-7 ngày', days: 7 },
                  { label: '-15 ngày', days: 15 },
                  { label: '-30 ngày', days: 30 },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() - item.days);
                      const iso = d.toISOString().split('T')[0];
                      if (onApplyDate) {
                        onApplyDate(iso);
                        onClose();
                      }
                    }}
                    className="px-2.5 py-1 text-xs font-mono rounded-md bg-[#F1F5F9] dark:bg-[#1B2536] hover:bg-[#E2E8F0] dark:hover:bg-[#232F42] text-[#0F172A] dark:text-[#F1F5F9] cursor-pointer transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-end gap-2 px-5 py-3 border-t border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 px-4 py-1.5 text-[13px] font-semibold rounded-lg border border-[#E2E8F0] dark:border-[#263244] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] transition-colors cursor-pointer"
          >
            Đóng
          </button>
          <button
            type="button"
            disabled={!isValid}
            onClick={handleConfirm}
            className={`min-h-9 px-4 py-1.5 text-[13px] font-semibold rounded-lg transition-colors ${
              isValid
                ? 'bg-[#D70018] hover:bg-[#A90010] text-white cursor-pointer'
                : 'bg-[#E2E8F0] dark:bg-[#1B2536] text-[#94A3B8] cursor-not-allowed'
            }`}
          >
            Áp dụng
          </button>
        </footer>
      </div>
    </div>
  );
};
