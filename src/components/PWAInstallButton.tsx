import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        id="btn-pwa-install"
        type="button"
        onClick={install}
        title="Tải ứng dụng về màn hình chính"
        className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2 sm:px-3 py-1.5 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span className="hidden lg:inline text-[13px] font-semibold">Cài app</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          id="btn-pwa-install-ios"
          type="button"
          onClick={() => setShowIOSGuide(true)}
          title="Thêm vào màn hình chính iPhone / iPad"
          className="inline-flex items-center justify-center gap-1.5 min-h-9 min-w-9 px-2 sm:px-3 py-1.5 rounded-lg border border-[#D70018]/40 bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#A90010] dark:text-[#FF6B78] hover:bg-[#FFE4E6] dark:hover:bg-[#4C111A] transition-colors duration-120 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline text-[13px] font-semibold">Cài app</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#111824] text-[#0F172A] dark:text-[#F1F5F9] border border-[#E2E8F0] dark:border-[#263244] shadow-xl overflow-hidden"
            >
              <header className="flex items-center justify-between px-4 py-3 border-b border-[#E2E8F0] dark:border-[#263244]">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/apple-touch-icon.png"
                    alt="Logo Nhập Trả POS"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-lg shadow-xs"
                  />
                  <div>
                    <h3 className="font-headline text-sm font-bold leading-tight">
                      Thêm vào Màn hình chính
                    </h3>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                      Nhập Trả POS · iOS Safari
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Đóng"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:bg-[#F1F5F9] dark:hover:bg-[#1B2536] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </header>

              <div className="p-4 space-y-3 text-xs text-[#475569] dark:text-[#CBD5E1]">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#A90010] dark:text-[#FF6B78] flex items-center justify-center shrink-0">
                    <Share className="w-3.5 h-3.5" />
                  </span>
                  <p className="leading-relaxed">
                    1. Chạm biểu tượng <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Chia sẻ</strong> trên thanh công cụ trình duyệt Safari.
                  </p>
                </div>
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-md bg-[#FFF1F2] dark:bg-[#3B0D14] text-[#A90010] dark:text-[#FF6B78] flex items-center justify-center shrink-0">
                    <PlusSquare className="w-3.5 h-3.5" />
                  </span>
                  <p className="leading-relaxed">
                    2. Cuộn xuống chọn <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Thêm vào MH chính</strong> rồi bấm <strong className="text-[#0F172A] dark:text-[#F1F5F9]">Thêm</strong> để lưu kèm logo ứng dụng.
                  </p>
                </div>
              </div>

              <footer className="px-4 py-3 border-t border-[#E2E8F0] dark:border-[#263244] bg-[#F8FAFC] dark:bg-[#161F2E]">
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full min-h-9 rounded-lg bg-[#D70018] hover:bg-[#A90010] text-white text-[13px] font-semibold cursor-pointer transition-colors"
                >
                  Đã hiểu
                </button>
              </footer>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
