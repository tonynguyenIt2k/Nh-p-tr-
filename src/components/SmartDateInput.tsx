import React, { useState, useEffect, useRef } from 'react';
import { Calendar, ClipboardCheck, Clock, AlertTriangle } from 'lucide-react';
import { parseSmartDate, formatDateToVN } from '../utils/pasteParser';

interface SmartDateInputProps {
  id: string;
  label: string;
  value: string; // ISO format: YYYY-MM-DD
  onChange: (isoDate: string) => void;
  isDark?: boolean;
  required?: boolean;
  onOpenPasteModal?: () => void;
  showTodayReset?: boolean;
  onResetToday?: () => void;
  isToday?: boolean;
  warningMessage?: string;
  icon?: 'calendar' | 'clock';
}

export const SmartDateInput: React.FC<SmartDateInputProps> = ({
  id,
  label,
  value,
  onChange,
  required = false,
  onOpenPasteModal,
  showTodayReset = false,
  onResetToday,
  isToday = false,
  warningMessage,
  icon = 'calendar',
}) => {
  const [displayValue, setDisplayValue] = useState<string>(() => formatDateToVN(value));
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const hiddenDateInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayValue(formatDateToVN(value));
  }, [value]);

  const showSuccessFeedback = (isoDate: string) => {
    const vnFormatted = formatDateToVN(isoDate);
    setPasteNotice(`Đã dán: ${vnFormatted}`);
    setTimeout(() => setPasteNotice(null), 3000);
  };

  const handleInputPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData?.getData('text');
    if (pasted) {
      const parsedIso = parseSmartDate(pasted);
      if (parsedIso) {
        e.preventDefault();
        onChange(parsedIso);
        setDisplayValue(formatDateToVN(parsedIso));
        showSuccessFeedback(parsedIso);
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDisplayValue(val);
    if (!val.trim()) {
      onChange('');
      return;
    }
    const parsedIso = parseSmartDate(val);
    if (parsedIso) {
      onChange(parsedIso);
    }
  };

  const handleInputBlur = () => {
    if (value) {
      setDisplayValue(formatDateToVN(value));
    } else {
      setDisplayValue('');
    }
  };

  const handleClipboardButtonClick = async () => {
    try {
      if (navigator?.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const parsedIso = parseSmartDate(text);
          if (parsedIso) {
            onChange(parsedIso);
            setDisplayValue(formatDateToVN(parsedIso));
            showSuccessFeedback(parsedIso);
            return;
          }
        }
      }
    } catch {
      // Permission blocked by iframe or browser
    }

    if (onOpenPasteModal) {
      onOpenPasteModal();
    } else {
      textInputRef.current?.focus();
      textInputRef.current?.select();
    }
  };

  const handleOpenCalendarPicker = () => {
    if (hiddenDateInputRef.current) {
      try {
        if ('showPicker' in HTMLInputElement.prototype) {
          hiddenDateInputRef.current.showPicker();
        } else {
          hiddenDateInputRef.current.focus();
        }
      } catch {
        hiddenDateInputRef.current.focus();
      }
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-[13px] font-semibold text-[#475569] dark:text-[#94A3B8]"
        >
          {label} {required && <span className="text-[#D70018] dark:text-[#FF6B78]">*</span>}
        </label>
        {showTodayReset && !isToday && onResetToday && (
          <button
            type="button"
            onClick={onResetToday}
            className="text-[11px] font-semibold text-[#A90010] dark:text-[#FF6B78] hover:underline cursor-pointer"
          >
            Về hôm nay
          </button>
        )}
      </div>

      <div className="relative flex items-center">
        <button
          type="button"
          onClick={handleOpenCalendarPicker}
          title="Chọn từ lịch"
          aria-label="Chọn từ lịch"
          className="absolute left-3 z-10 text-[#64748B] hover:text-[#A90010] dark:hover:text-[#FF6B78] transition-colors cursor-pointer"
        >
          {icon === 'clock' ? <Clock className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
        </button>

        <input
          id={id}
          ref={textInputRef}
          type="text"
          value={displayValue}
          onChange={handleInputChange}
          onPaste={handleInputPaste}
          onBlur={handleInputBlur}
          placeholder="DD/MM/YYYY"
          className="w-full min-h-10 pl-9 pr-14 py-2 rounded-lg bg-[#F8FAFC] dark:bg-[#161F2E] border border-[#E2E8F0] dark:border-[#263244] text-sm font-mono tabular-nums font-semibold text-[#0F172A] dark:text-[#F1F5F9] placeholder-[#94A3B8] focus:outline-none focus:border-[#A90010] dark:focus:border-[#FF6B78] focus:ring-1 focus:ring-[#A90010] dark:focus:ring-[#FF6B78] transition-colors"
        />

        <input
          ref={hiddenDateInputRef}
          type="date"
          tabIndex={-1}
          value={value}
          onChange={(e) => {
            if (e.target.value) {
              onChange(e.target.value);
              setDisplayValue(formatDateToVN(e.target.value));
            }
          }}
          className="sr-only pointer-events-none absolute opacity-0 w-0 h-0"
        />

        <button
          type="button"
          onClick={handleClipboardButtonClick}
          title="Dán ngày"
          className="absolute right-1.5 z-10 px-2.5 py-1 rounded-md bg-[#F1F5F9] dark:bg-[#232F42] text-[#475569] dark:text-[#CBD5E1] hover:text-[#A90010] dark:hover:text-[#FF6B78] text-xs font-semibold transition-colors cursor-pointer active:scale-95"
        >
          Dán
        </button>
      </div>

      {pasteNotice && (
        <div className="flex items-center gap-1 text-xs font-medium text-[#15803D] dark:text-[#A7F3D0]">
          <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
          <span>{pasteNotice}</span>
        </div>
      )}

      {warningMessage && (
        <div className="flex items-center gap-1 text-xs text-[#B45309] dark:text-[#FDE68A] font-semibold">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{warningMessage}</span>
        </div>
      )}
    </div>
  );
};
