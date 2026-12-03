import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Heart,
  Receipt,
  ShieldCheck,
  Store,
  User,
} from 'lucide-react';
import { AiSupportWidget } from './components/AiSupportWidget';
import { BrandView } from './components/BrandView';
import { CheckoutDrawer } from './components/CheckoutDrawer';
import { QrModal } from './components/QrModal';
import { FloatingStatusPill, RepopLogo } from './components/RepopLogo';
import { ShopperView } from './components/ShopperView';
import { UI_COPY } from './data/repopData';
import {
  AppMode,
  BrandTab,
  CheckoutRequest,
  Language,
  QrPassPayload,
  ShopperTab,
} from './types';

interface ToastState {
  id: number;
  message: string;
  icon: 'heart' | 'check';
}

export default function App() {
  const [mode, setMode] = useState<AppMode>('shopper');
  const [lang, setLang] = useState<Language>('en');
  const [shopperTab, setShopperTab] = useState<ShopperTab>('map');
  const [brandTab, setBrandTab] = useState<BrandTab>('footfall');

  // Shared live state between Brand Flash Clearance and Shopper Mystery Drop
  const [flashSaleLive, setFlashSaleLive] = useState<boolean>(false);

  // Modal & Toast state
  const [checkoutRequest, setCheckoutRequest] = useState<CheckoutRequest | null>(null);
  const [qrPayload, setQrPayload] = useState<QrPassPayload | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const workspaceRef = useRef<HTMLElement | null>(null);

  const t = UI_COPY[lang];

  const showToast = useCallback((message: string, icon: 'heart' | 'check' = 'check') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, icon });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const enterWorkspace = (
    targetMode: AppMode,
    options?: { shopperTab?: ShopperTab; brandTab?: BrandTab }
  ) => {
    setMode(targetMode);
    if (options?.shopperTab) setShopperTab(options.shopperTab);
    if (options?.brandTab) setBrandTab(options.brandTab);
    window.requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleToggleFlashSale = () => {
    setFlashSaleLive((prev) => {
      const next = !prev;
      showToast(
        next
          ? lang === 'en'
            ? 'Flash sale live · 23 items pushed to nearby shoppers'
            : '플래시 세일 시작 · 23개 품목 인근 쇼퍼에게 발송됨'
          : lang === 'en'
          ? 'Flash clearance paused'
          : '플래시 클리어런스가 일시 중지되었습니다',
        'check'
      );
      return next;
    });
  };

  const handlePreviewMysteryDrop = () => {
    enterWorkspace('shopper', { shopperTab: 'mystery' });
  };

  return (
    <div className="min-h-screen bg-white text-[#18181B] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EAE2E8]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Bold Magenta RE:POP Wordmark + DEMO DATA Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode('shopper');
                setShopperTab('map');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A9C] rounded-lg"
              aria-label="RE:POP Home"
            >
              <RepopLogo className="h-6 sm:h-8 w-auto" />
            </button>
            <span className="rounded-full bg-[#F5EFF4] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold tracking-wide text-[#18181B]/65 whitespace-nowrap shrink-0">
              {t.demoData}
            </span>
          </div>

          {/* Center: Mode Switcher (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-1 rounded-full bg-[#F5EFF4] p-1 border border-[#EAE2E8]/70"
            aria-label="Workspace mode switcher"
          >
            <button
              type="button"
              onClick={() => enterWorkspace('shopper')}
              aria-pressed={mode === 'shopper'}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
                mode === 'shopper'
                  ? 'bg-[#18181B] text-white shadow-xs'
                  : 'text-[#18181B]/65 hover:text-[#18181B]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{t.shopperMode}</span>
            </button>
            <button
              type="button"
              onClick={() => enterWorkspace('brand')}
              aria-pressed={mode === 'brand'}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
                mode === 'brand'
                  ? 'bg-[#E85A9C] text-white shadow-xs'
                  : 'text-[#18181B]/65 hover:text-[#18181B]'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>{t.brandMode}</span>
            </button>
          </nav>

          {/* Right: EN / KR Language Toggle */}
          <div
            className="inline-flex items-center rounded-full bg-[#F5EFF4] p-1 border border-[#EAE2E8]/70 shrink-0"
            role="group"
            aria-label="Language toggle"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`min-w-[38px] rounded-full px-2.5 py-1 text-xs font-extrabold transition-colors whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#18181B]/55 hover:text-[#18181B]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('kr')}
              aria-pressed={lang === 'kr'}
              className={`min-w-[38px] rounded-full px-2.5 py-1 text-xs font-extrabold transition-colors whitespace-nowrap ${
                lang === 'kr'
                  ? 'bg-white text-[#18181B] shadow-xs'
                  : 'text-[#18181B]/55 hover:text-[#18181B]'
              }`}
            >
              KR
            </button>
          </div>
        </div>

        {/* Mobile Mode Switcher Row */}
        <div className="md:hidden border-t border-[#F5EFF4] px-4 py-2 bg-white">
          <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#F5EFF4] p-1">
            <button
              type="button"
              onClick={() => enterWorkspace('shopper')}
              aria-pressed={mode === 'shopper'}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-full px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                mode === 'shopper'
                  ? 'bg-[#18181B] text-white shadow-xs'
                  : 'text-[#18181B]/65'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{t.shopperMode}</span>
            </button>
            <button
              type="button"
              onClick={() => enterWorkspace('brand')}
              aria-pressed={mode === 'brand'}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-full px-3 py-1.5 text-xs font-bold transition-all whitespace-nowrap ${
                mode === 'brand'
                  ? 'bg-[#E85A9C] text-white shadow-xs'
                  : 'text-[#18181B]/65'
              }`}
            >
              <Store className="h-3.5 w-3.5" />
              <span>{t.brandMode}</span>
            </button>
          </div>
        </div>
      </header>

      {/* ================================================================ */}
      {/* SLEEK LANDING HERO SECTION                                       */}
      {/* ================================================================ */}
      <section className="relative border-b border-[#EAE2E8] bg-white overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Condensed Editorial Display Headline & Quick Entry CTAs */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-semibold text-[#18181B]/55">
                <span className="text-[#E85A9C] font-bold">Seongsu-dong, Seoul</span>
                <span aria-hidden="true">·</span>
                <span>
                  {lang === 'en'
                    ? 'Retail, Reuse, Real-time Pop-up OS'
                    : '리테일 · 리유즈 · 실시간 성수 팝업 OS'}
                </span>
              </div>

              <h1
                className="mt-4 font-extrabold tracking-tight text-[#18181B] uppercase text-balance"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {lang === 'en' ? (
                  <span className="block text-[2.85rem] sm:text-[3.85rem] lg:text-[4.5rem] leading-[0.94]">
                    <span className="block">KNOW THE LINE BEFORE YOU GO.</span>
                    <span className="mt-1.5 inline-block bg-[#E85A9C] text-white px-2.5 py-0.5 mr-2">
                      RENT YOUR BOOTH.
                    </span>
                    <span className="mt-1.5 inline-block bg-[#16A34A] text-white px-2.5 py-0.5">
                      SELL OUT FAST.
                    </span>
                  </span>
                ) : (
                  <span className="block text-[2.25rem] sm:text-[3.1rem] lg:text-[3.6rem] leading-[1.08] tracking-tight">
                    <span className="block">가기 전에 대기줄을 확인하세요.</span>
                    <span className="mt-2 inline-block bg-[#E85A9C] text-white px-3 py-0.5 mr-2">
                      팝업 공간 예약부터
                    </span>
                    <span className="mt-2 inline-block bg-[#16A34A] text-white px-3 py-0.5">
                      마감 완판까지 빠르게.
                    </span>
                  </span>
                )}
              </h1>

              <p className="mt-5 text-base sm:text-lg text-[#18181B]/70 max-w-xl leading-relaxed">
                {lang === 'en'
                  ? 'Live queue maps and final-hours Mystery Drops for Seongsu shoppers—paired with AI footfall forecasting, 1-click permits, and circular reusable kits for brands.'
                  : '성수동 쇼퍼를 위한 실시간 대기 지도와 마감 미스터리 드롭, 그리고 브랜드를 위한 AI 유동인구 예측·원클릭 인허가·순환 집기 대여를 하나의 OS로 연결합니다.'}
              </p>

              {/* Two Quick Entry Action Buttons */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => enterWorkspace('shopper', { shopperTab: 'map' })}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#18181B] px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#27272A] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
                >
                  <User className="h-4 w-4 text-[#E85A9C]" />
                  <span>{lang === 'en' ? 'Explore as Shopper' : '쇼퍼로 둘러보기'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => enterWorkspace('brand', { brandTab: 'footfall' })}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#E85A9C] px-6 py-3 text-sm sm:text-base font-bold text-white shadow-sm hover:bg-[#D14286] active:scale-[0.99] transition-all whitespace-nowrap shrink-0"
                >
                  <Store className="h-4 w-4" />
                  <span>{lang === 'en' ? 'Open a Pop-Up as Brand' : '브랜드로 팝업 열기'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Right: Stylized Seongsu Live Pulse Preview Card with Interactive Quick-Jumps */}
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl bg-[#F5EFF4] border border-[#EAE2E8] p-5 sm:p-6 overflow-hidden">
                {/* Minimalist Seongsu Grid Motif Background */}
                <svg
                  viewBox="0 0 400 280"
                  className="w-full h-44 sm:h-48 rounded-2xl bg-white border border-[#EAE2E8]"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <radialGradient id="heroHeat" cx="62%" cy="54%" r="44%">
                      <stop offset="0%" stopColor="#E85A9C" stopOpacity="0.42" />
                      <stop offset="65%" stopColor="#F59E0B" stopOpacity="0.16" />
                      <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <rect width="400" height="280" fill="#FFFFFF" />
                  <rect x="14" y="14" width="122" height="114" rx="14" fill="#F5EFF4" />
                  <rect x="152" y="14" width="234" height="114" rx="14" fill="#F5EFF4" />
                  <rect x="14" y="144" width="176" height="122" rx="14" fill="#F5EFF4" />
                  <rect x="206" y="144" width="180" height="122" rx="14" fill="#F5EFF4" />
                  <rect width="400" height="280" fill="url(#heroHeat)" />
                  {/* Target Ring */}
                  <circle cx="252" cy="154" r="36" fill="#16A34A" fillOpacity="0.08" stroke="#16A34A" strokeWidth="3.5" />
                  {/* Live Pink Pins */}
                  <circle cx="96" cy="78" r="10" fill="#FFFFFF" />
                  <circle cx="96" cy="78" r="5.5" fill="#E85A9C" />
                  <circle cx="252" cy="154" r="10" fill="#FFFFFF" />
                  <circle cx="252" cy="154" r="5.5" fill="#E85A9C" />
                  <circle cx="122" cy="212" r="10" fill="#FFFFFF" />
                  <circle cx="122" cy="212" r="5.5" fill="#E85A9C" />
                </svg>

                {/* Interactive Signature Floating Pills Overlay */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => enterWorkspace('shopper', { shopperTab: 'map' })}
                    className="transition-transform hover:-translate-y-0.5 focus:outline-none"
                  >
                    <FloatingStatusPill
                      dotColor="pink"
                      text={lang === 'en' ? 'Live: 10 min wait' : '실시간: 10분 대기'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => enterWorkspace('brand', { brandTab: 'footfall' })}
                    className="transition-transform hover:-translate-y-0.5 focus:outline-none"
                  >
                    <FloatingStatusPill
                      dotColor="green"
                      text={lang === 'en' ? 'AI forecast · Sat 2–6 PM' : 'AI 예측 · 토 14–18시'}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => enterWorkspace('brand', { brandTab: 'circular' })}
                    className="transition-transform hover:-translate-y-0.5 focus:outline-none"
                  >
                    <FloatingStatusPill
                      dotColor="pink"
                      text={lang === 'en' ? '4 fixtures reused · 420 kg saved' : '집기 4종 재사용 · 420 kg 절감'}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Interactive Prototype Workspace */}
      <main ref={workspaceRef} className="flex-1 scroll-mt-16">
        {mode === 'shopper' ? (
          <ShopperView
            activeTab={shopperTab}
            onSelectTab={setShopperTab}
            lang={lang}
            onShowToast={showToast}
            onOpenQr={setQrPayload}
            onOpenCheckout={setCheckoutRequest}
            flashSaleLiveFromBrand={flashSaleLive}
          />
        ) : (
          <BrandView
            activeTab={brandTab}
            onSelectTab={setBrandTab}
            lang={lang}
            onShowToast={showToast}
            flashSaleLive={flashSaleLive}
            onToggleFlashSale={handleToggleFlashSale}
            onPreviewMysteryDrop={handlePreviewMysteryDrop}
          />
        )}
      </main>

      {/* Editorial Footer with PIPA Data Privacy Compliance & Instant Tourist Tax Refund */}
      <footer className="mt-12 border-t border-[#EAE2E8] bg-[#F5EFF4]/45">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-24 sm:pb-12 space-y-6">
          {/* Trust & Compliance Strip */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-6 border-b border-[#EAE2E8]">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#EAE2E8] text-[#16A34A] shrink-0">
                <ShieldCheck className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold tracking-wide text-[#18181B]">
                  {lang === 'en' ? 'PIPA Data Privacy Compliance' : '개인정보보호법(PIPA) 컴플라이언스'}
                </h2>
                <p className="mt-1 text-xs text-[#18181B]/65 leading-relaxed">
                  {lang === 'en'
                    ? 'Fully compliant with Korea’s Personal Information Protection Act (PIPA). All Seongsu footfall telemetry is aggregated and anonymized on-device with zero facial tracking.'
                    : '대한민국 개인정보보호법(PIPA)을 철저히 준수합니다. 성수동 유동인구 예측 데이터는 안면 인식 없이 비식별·통계화하여 안전하게 처리됩니다.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white border border-[#EAE2E8] text-[#E85A9C] shrink-0">
                <Receipt className="h-4.5 w-4.5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold tracking-wide text-[#18181B]">
                  {lang === 'en' ? 'Instant Tourist Tax Refund' : '외국인 즉시 환급 (Tax-Free) 지원'}
                </h2>
                <p className="mt-1 text-xs text-[#18181B]/65 leading-relaxed">
                  {lang === 'en'
                    ? 'Passport-scan VAT tax-free checkout built into every RE:POP POS terminal across Seongsu-dong—eligible international visitors receive instant in-store tax refunds.'
                    : '성수동 RE:POP 연동 POS에서 여권 스캔 한 번으로 부가세 즉시 환급(Tax Refund) 결제를 지원해 외국인 방문객의 구매 전환을 높입니다.'}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Brand Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#18181B]/55">
            <div className="flex items-center gap-2.5">
              <RepopLogo className="h-3.5 w-auto opacity-90" />
              <span>
                {lang === 'en'
                  ? 'Retail, Reuse, Real-time · Seongsu-dong, Seoul'
                  : 'Retail, Reuse, Real-time · 서울 성수동 팝업 OS'}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => enterWorkspace(mode === 'shopper' ? 'brand' : 'shopper')}
                className="font-semibold text-[#18181B]/75 hover:text-[#E85A9C] transition-colors"
              >
                {mode === 'shopper'
                  ? lang === 'en'
                    ? 'Switch to Brand Dashboard →'
                    : '브랜드 대시보드로 전환 →'
                  : lang === 'en'
                  ? 'Switch to Shopper App →'
                  : '쇼퍼 앱으로 전환 →'}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Dark Toast Notification (e.g. "♥ Saved. We'll remind you before it ends.") */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 px-4 w-full max-w-md flex justify-center pointer-events-none"
        >
          <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full bg-[#18181B] px-5 py-3 text-sm font-semibold text-white shadow-xl border border-white/10">
            {toast.icon === 'heart' ? (
              <Heart className="h-4 w-4 text-[#E85A9C] fill-[#E85A9C] shrink-0" />
            ) : (
              <Check className="h-4 w-4 text-[#16A34A] stroke-[3] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Interactive Checkout & Instant Tourist Tax Refund Drawer */}
      <CheckoutDrawer
        request={
          checkoutRequest
            ? {
                ...checkoutRequest,
                onComplete: (details) => {
                  const callback = checkoutRequest.onComplete;
                  setCheckoutRequest(null);
                  callback(details);
                },
              }
            : null
        }
        lang={lang}
        onClose={() => setCheckoutRequest(null)}
      />

      {/* Interactive QR Pass & Mystery Drop Pickup Modal */}
      <QrModal payload={qrPayload} lang={lang} onClose={() => setQrPayload(null)} />

      {/* Floating Bottom-Right RE:POP AI Support Widget (EN/KR/JP/CN) */}
      <AiSupportWidget appLang={lang} onShowToast={showToast} />
    </div>
  );
}

