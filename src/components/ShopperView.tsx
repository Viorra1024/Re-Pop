import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Heart,
  MapPin,
  Package,
  QrCode,
  Recycle,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ENDING_SOON_POPUPS,
  MAP_POPUP_PINS,
  UI_COPY,
  formatCountdownFull,
  formatHms,
  formatKrw,
} from '../data/repopData';
import {
  CheckoutRequest,
  Language,
  MapPopupPin,
  QrPassPayload,
  ShopperTab,
} from '../types';
import { FloatingStatusPill } from './RepopLogo';

interface ShopperViewProps {
  activeTab: ShopperTab;
  onSelectTab: (tab: ShopperTab) => void;
  lang: Language;
  onShowToast: (message: string, icon?: 'heart' | 'check') => void;
  onOpenQr: (payload: QrPassPayload) => void;
  onOpenCheckout: (request: CheckoutRequest) => void;
  flashSaleLiveFromBrand: boolean;
}

const MYSTERY_TOTAL_SECONDS = 3 * 3600; // 3 hours window

export const ShopperView: React.FC<ShopperViewProps> = ({
  activeTab,
  onSelectTab,
  lang,
  onShowToast,
  onOpenQr,
  onOpenCheckout,
  flashSaleLiveFromBrand,
}) => {
  const t = UI_COPY[lang];

  // Tab A: Seongsu Now Map state
  const [selectedPinId, setSelectedPinId] = useState<string>('super-glow');
  const [selectedSlots, setSelectedSlots] = useState<Record<string, string>>({
    'seoul-forest-scent': '4:15 PM',
    'super-glow': '4:30 PM',
    'archive-denim': '5:00 PM',
  });
  const [confirmedReservations, setConfirmedReservations] = useState<Record<string, string>>({});

  // Tab B: Wishlist & Countdown state
  const [savedIds, setSavedIds] = useState<string[]>(['pink-ribbon']);
  const [wishlistFilter, setWishlistFilter] = useState<'all' | 'saved' | 'ending'>('all');

  // Shared live second ticker for countdowns (Tab B + Tab C)
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Tab C: Mystery Drop state
  const [boxesLeft, setBoxesLeft] = useState<number>(4);
  const [mysteryClaimedCode, setMysteryClaimedCode] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedPin: MapPopupPin =
    MAP_POPUP_PINS.find((p) => p.id === selectedPinId) ?? MAP_POPUP_PINS[1];

  const activeSlotTime = selectedSlots[selectedPin.id] ?? selectedPin.nextSlot;
  const confirmedSlotTime = confirmedReservations[selectedPin.id];
  const isCurrentSlotConfirmed = confirmedSlotTime === activeSlotTime;

  const getWaitPillText = (pin: MapPopupPin) => {
    if (pin.waitMinutes === 0) return t.noWait;
    return `${pin.waitMinutes} ${t.minSuffix}`;
  };

  const getWaitDetailText = (pin: MapPopupPin) => {
    if (pin.waitMinutes === 0) return t.noWait;
    return `${pin.waitMinutes} ${t.minWaitSuffix}`;
  };

  const handleReserveOrOpenQr = () => {
    const code = `RP-${selectedPin.id.slice(0, 3).toUpperCase()}-${activeSlotTime.replace(/[:\s]/g, '')}`;
    const openQrPass = (policyNote?: string) => {
      onOpenQr({
        type: 'slot',
        code,
        title: selectedPin.name[lang],
        subtitle: `${selectedPin.district[lang]} · ${selectedPin.category[lang]}`,
        timeLabel: `${activeSlotTime} (${lang === 'en' ? '15 min entry grace' : '15분 입장 유예'})`,
        location: selectedPin.street[lang],
        badgeText: t.slotConfirmedBtn(activeSlotTime),
        policyNote,
      });
    };

    if (isCurrentSlotConfirmed) {
      openQrPass();
      return;
    }

    onOpenCheckout({
      type: 'preorder',
      itemTitle: `${selectedPin.name[lang]} · ${lang === 'en' ? 'Entry + Pre-Order Kit' : '입장 슬롯 + 사전예약 키트'}`,
      itemSubtitle: `${selectedPin.district[lang]} · ${selectedPin.category[lang]}`,
      location: selectedPin.street[lang],
      timeLabel: activeSlotTime,
      subtotalKrw: 35000,
      vatRefundKrw: 2500,
      onComplete: ({ paymentLabel, vatRefundApplied, finalTotalKrw }) => {
        setConfirmedReservations((prev) => ({
          ...prev,
          [selectedPin.id]: activeSlotTime,
        }));
        onShowToast(
          lang === 'en'
            ? `${activeSlotTime} slot confirmed (${formatKrw(finalTotalKrw)} via ${paymentLabel})`
            : `${activeSlotTime} 슬롯 확정 (${paymentLabel} · ${formatKrw(finalTotalKrw)})`,
          'check'
        );
        openQrPass(
          vatRefundApplied
            ? lang === 'en'
              ? 'Instant Tourist VAT Refund applied via ephemeral passport token (PIPA compliant).'
              : '일회성 여권 토큰으로 외국인 즉시 VAT 환급이 적용되었습니다 (PIPA 준수).'
            : undefined
        );
      },
    });
  };

  const handleToggleWishlist = (id: string) => {
    const alreadySaved = savedIds.includes(id);
    if (alreadySaved) {
      setSavedIds((prev) => prev.filter((item) => item !== id));
      onShowToast(t.removedToast, 'check');
    } else {
      setSavedIds((prev) => [...prev, id]);
      onShowToast(t.savedToast, 'heart');
    }
  };

  // Tab C calculations (starts at 2:59:51 like screenshot 2)
  const mysteryRemaining = Math.max(0, 2 * 3600 + 59 * 60 + 51 - elapsedSeconds);
  const mysteryProgress = mysteryRemaining / MYSTERY_TOTAL_SECONDS;
  const ringRadius = 92;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - mysteryProgress);

  const handleClaimMysteryDrop = () => {
    const openMysteryQr = (code: string, vatApplied?: boolean) => {
      onOpenQr({
        type: 'mystery',
        code,
        title: lang === 'en' ? 'Night Market Mystery Drop' : '나이트 마켓 미스터리 드롭',
        subtitle:
          lang === 'en'
            ? 'Final-Hours Curated Archive Box (₩29,000)'
            : '마감 아카이브 큐레이션 박스 (₩29,000)',
        timeLabel: `${formatHms(mysteryRemaining)} ${t.untilClose}`,
        location: lang === 'en' ? 'Yeonmujang 5-gil 12 · 400 m away' : '연무장5길 12 · 400m 거리',
        badgeText: t.finalHoursUnlocked,
        policyNote: vatApplied
          ? `${t.pickupPolicyNote} ${
              lang === 'en'
                ? 'Instant VAT refund applied via ephemeral token.'
                : '일회성 여권 토큰 즉시 환급 적용 완료.'
            }`
          : t.pickupPolicyNote,
      });
    };

    if (mysteryClaimedCode) {
      openMysteryQr(mysteryClaimedCode);
      return;
    }

    if (boxesLeft <= 0) return;

    onOpenCheckout({
      type: 'mystery',
      itemTitle: lang === 'en' ? 'Night Market Mystery Drop Box' : '나이트 마켓 미스터리 드롭 박스',
      itemSubtitle:
        lang === 'en'
          ? '3–4 curated archive items (₩85,000+ retail value)'
          : '정가 ₩85,000+ 상당 아카이브 3~4종 랜덤 구성',
      location: lang === 'en' ? 'Yeonmujang 5-gil 12 · 400 m away' : '연무장5길 12 · 400m 거리',
      timeLabel: `${formatHms(mysteryRemaining)} ${t.untilClose}`,
      subtotalKrw: 29000,
      vatRefundKrw: 2000,
      onComplete: ({ paymentLabel, vatRefundApplied, finalTotalKrw }) => {
        const newCode = `MYST-SS-${409 - boxesLeft}`;
        setBoxesLeft((prev) => Math.max(0, prev - 1));
        setMysteryClaimedCode(newCode);
        onShowToast(
          lang === 'en'
            ? `Mystery Drop paid (${formatKrw(finalTotalKrw)} via ${paymentLabel})! QR ready.`
            : `미스터리 드롭 결제 완료 (${paymentLabel} · ${formatKrw(finalTotalKrw)})! QR을 확인하세요.`,
          'check'
        );
        openMysteryQr(newCode, vatRefundApplied);
      },
    });
  };

  const filteredEndingPopups = ENDING_SOON_POPUPS.filter((popup) => {
    if (wishlistFilter === 'saved') return savedIds.includes(popup.id);
    if (wishlistFilter === 'ending') return popup.initialSecondsRemaining <= 3 * 86400;
    return true;
  });

  const tabs: { id: ShopperTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    { id: 'map', label: t.shopperTabs.map, icon: <MapPin className="h-4 w-4" /> },
    {
      id: 'wishlist',
      label: t.shopperTabs.wishlist,
      icon: <Heart className="h-4 w-4" />,
      badge: savedIds.length > 0 ? String(savedIds.length) : undefined,
    },
    {
      id: 'mystery',
      label: t.shopperTabs.mystery,
      icon: <Package className="h-4 w-4" />,
      badge: `${boxesLeft}`,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Sub-tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EAE2E8]">
        <div
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[#F5EFF4] p-1.5 overflow-x-auto max-w-full"
          role="tablist"
          aria-label={t.shopperMode}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectTab(tab.id)}
                className={`inline-flex items-center gap-2 min-h-[42px] rounded-xl px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-[#18181B] shadow-sm'
                    : 'text-[#18181B]/65 hover:text-[#18181B]'
                }`}
              >
                <span className={isActive ? 'text-[#E85A9C]' : 'text-[#18181B]/45'}>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                      isActive ? 'bg-[#E85A9C]/14 text-[#E85A9C]' : 'bg-[#18181B]/8 text-[#18181B]/65'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Context Floating Status Pill */}
        <div className="hidden md:flex items-center gap-2.5">
          {activeTab === 'map' && (
            <>
              <FloatingStatusPill
                dotColor="pink"
                text={`${t.livePrefix} ${getWaitDetailText(selectedPin)}`}
              />
              {isCurrentSlotConfirmed && (
                <FloatingStatusPill dotColor="green" text={t.slotConfirmedPill} />
              )}
            </>
          )}
          {activeTab === 'wishlist' && (
            <FloatingStatusPill
              dotColor="pink"
              text={
                lang === 'en'
                  ? `${savedIds.length} pop-up${savedIds.length === 1 ? '' : 's'} tracked`
                  : `${savedIds.length}개 팝업 알림 설정됨`
              }
            />
          )}
          {activeTab === 'mystery' && (
            <>
              <FloatingStatusPill
                dotColor="pink"
                text={lang === 'en' ? 'Mystery Drop · 400 m away' : '미스터리 드롭 · 400m 거리'}
              />
              <FloatingStatusPill dotColor="green" text={t.finalHoursUnlocked} />
            </>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* TAB A: SEONGSU NOW (LIVE QUEUE MAP)                              */}
      {/* ================================================================ */}
      {activeTab === 'map' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Stylized Seongsu-dong Street Grid */}
          <div className="lg:col-span-7">
            <div className="flex items-end justify-between gap-4 mb-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
                  {t.seongsuNowTitle}
                </h1>
                <p className="mt-1 text-sm text-[#18181B]/65 max-w-xl">{t.seongsuNowSub}</p>
              </div>
            </div>

            {/* Minimalist Seongsu Map Canvas matching Screenshot 1 */}
            <div className="relative rounded-3xl bg-white border border-[#EAE2E8] p-3 sm:p-4 shadow-sm overflow-hidden">
              {/* Top-right floating pill inside map for mobile/compact parity with screenshot 1 */}
              <div className="absolute top-5 right-5 z-20 lg:hidden">
                <FloatingStatusPill
                  dotColor="pink"
                  text={`${t.livePrefix} ${getWaitDetailText(selectedPin)}`}
                />
              </div>

              <div
                className="relative w-full aspect-[4/4.2] sm:aspect-[16/12] rounded-2xl bg-white overflow-hidden select-none"
                aria-label="Seongsu-dong interactive live queue map"
              >
                {/* Stylized city blocks (soft lavender-gray #F5EFF4 / #EAE2E8 separated by crisp white streets) */}
                <svg
                  viewBox="0 0 600 460"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  {/* Crisp white street background */}
                  <rect width="600" height="460" fill="#FFFFFF" />

                  {/* Top Row City Blocks */}
                  <rect x="14" y="14" width="186" height="128" rx="18" fill="#F5EFF4" />
                  <rect x="28" y="28" width="158" height="100" rx="12" fill="#EAE2E8" opacity="0.65" />

                  <rect x="224" y="14" width="362" height="128" rx="18" fill="#F5EFF4" />
                  <rect x="240" y="28" width="330" height="100" rx="12" fill="#EAE2E8" opacity="0.65" />

                  {/* Middle Row City Blocks */}
                  <rect x="14" y="166" width="242" height="150" rx="18" fill="#F5EFF4" />
                  <rect x="28" y="180" width="214" height="122" rx="12" fill="#EAE2E8" opacity="0.65" />

                  <rect x="282" y="166" width="304" height="150" rx="18" fill="#F5EFF4" />
                  <rect x="298" y="180" width="272" height="122" rx="12" fill="#EAE2E8" opacity="0.65" />

                  {/* Bottom Row City Blocks */}
                  <rect x="14" y="340" width="268" height="106" rx="18" fill="#F5EFF4" />
                  <rect x="28" y="354" width="240" height="78" rx="12" fill="#EAE2E8" opacity="0.65" />

                  <rect x="308" y="340" width="278" height="106" rx="18" fill="#F5EFF4" />
                  <rect x="322" y="354" width="250" height="78" rx="12" fill="#EAE2E8" opacity="0.65" />

                  {/* Subtle street labels */}
                  <text
                    x="36"
                    y="157"
                    fill="#18181B"
                    opacity="0.32"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="0.06em"
                  >
                    SEOUL FOREST 2-GIL
                  </text>
                  <text
                    x="320"
                    y="331"
                    fill="#18181B"
                    opacity="0.34"
                    fontSize="11"
                    fontWeight="600"
                    letterSpacing="0.06em"
                  >
                    YEONMUJANG-GIL
                  </text>
                  <text
                    x="213"
                    y="128"
                    fill="#18181B"
                    opacity="0.28"
                    fontSize="10"
                    fontWeight="600"
                    transform="rotate(-90 213 128)"
                    letterSpacing="0.08em"
                  >
                    SEONGSU-RO
                  </text>
                </svg>

                {/* Interactive Pink Map Pins + Floating Wait Pills */}
                {MAP_POPUP_PINS.map((pin) => {
                  const isSelected = pin.id === selectedPin.id;
                  const isBooked = Boolean(confirmedReservations[pin.id]);

                  const pillStyle =
                    pin.waitTier === 'none'
                      ? 'bg-[#16A34A] text-white border-[#16A34A]'
                      : pin.waitTier === 'moderate'
                      ? 'bg-white text-[#18181B] border-[#18181B] border-2'
                      : 'bg-[#18181B] text-white border-[#18181B]';

                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none z-10"
                      aria-pressed={isSelected}
                      aria-label={`${pin.name[lang]} — ${getWaitDetailText(pin)}`}
                    >
                      {/* Wait-time Pill */}
                      <span
                        className={`mb-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold shadow-md transition-transform duration-150 whitespace-nowrap ${pillStyle} ${
                          isSelected ? 'scale-108 shadow-lg' : 'group-hover:scale-105'
                        }`}
                      >
                        {isBooked && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                        {getWaitPillText(pin)}
                      </span>

                      {/* Pink Map Pin Marker */}
                      <span className="relative flex h-9 w-9 items-center justify-center">
                        {isSelected && (
                          <span className="absolute inset-0 rounded-full bg-[#E85A9C]/25 scale-125" />
                        )}
                        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-[#18181B]/10 transition-transform duration-150 group-hover:scale-110">
                          <span className="h-4.5 w-4.5 rounded-full bg-[#E85A9C]" />
                        </span>
                      </span>

                      {/* Subtle Pop-up Name Caption */}
                      <span
                        className={`mt-1.5 rounded-md px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap transition-colors ${
                          isSelected
                            ? 'bg-[#18181B] text-white'
                            : 'bg-white/90 text-[#18181B]/75'
                        }`}
                      >
                        {pin.name[lang]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Bottom quick pin selector row for effortless switching */}
              <div className="mt-3 flex flex-wrap items-center gap-2 pt-3 border-t border-[#F5EFF4]">
                {MAP_POPUP_PINS.map((pin) => {
                  const active = pin.id === selectedPin.id;
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#F5EFF4] text-[#18181B] ring-1 ring-[#E85A9C]'
                          : 'bg-white text-[#18181B]/65 hover:bg-[#F5EFF4]/60'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          pin.waitTier === 'none'
                            ? 'bg-[#16A34A]'
                            : pin.waitTier === 'moderate'
                            ? 'bg-[#E85A9C]'
                            : 'bg-[#18181B]'
                        }`}
                      />
                      <span>{pin.name[lang]}</span>
                      <span className="text-[#18181B]/45 tabular-nums">{getWaitPillText(pin)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Bottom-Sheet Style Detail Card (matches Screenshot 1 bottom drawer) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-[#EAE2E8] p-6 shadow-md">
              {/* Mobile-sheet style grab handle */}
              <div className="mx-auto mb-5 h-1.5 w-11 rounded-full bg-[#EAE2E8]" aria-hidden="true" />

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#E85A9C]">{selectedPin.category[lang]}</p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#18181B]">
                    {selectedPin.name[lang]}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-[#18181B]/60">
                    <span>{selectedPin.district[lang]}</span>
                    <span className="mx-1.5">·</span>
                    <span
                      className={`font-bold ${
                        selectedPin.waitTier === 'high' ? 'text-[#18181B]' : 'text-[#16A34A]'
                      }`}
                    >
                      {getWaitDetailText(selectedPin)}
                    </span>
                  </p>
                </div>
                {isCurrentSlotConfirmed && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#16A34A]/12 px-2.5 py-1 text-xs font-bold text-[#16A34A] whitespace-nowrap">
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                    {t.slotConfirmedPill}
                  </span>
                )}
              </div>

              {/* Pop-up Highlight Strip */}
              <div className="mt-4 rounded-2xl bg-[#F5EFF4] px-4 py-3 text-sm text-[#18181B]/80">
                <p className="font-medium">{selectedPin.highlights[lang]}</p>
                <p className="mt-1 text-xs text-[#18181B]/55 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#E85A9C]" />
                  {selectedPin.street[lang]}
                </p>
              </div>

              {/* Live metrics row */}
              <div className="mt-4 grid grid-cols-3 gap-2.5">
                <div className="rounded-2xl bg-[#F5EFF4]/70 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#18181B]/55">
                    <Users className="h-3.5 w-3.5 text-[#E85A9C]" />
                    <span>{t.liveCrowd}</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-[#18181B] tabular-nums">
                    {selectedPin.crowdCount}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5EFF4]/70 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#18181B]/55">
                    <Clock className="h-3.5 w-3.5 text-[#18181B]/60" />
                    <span>{t.closingAt}</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-[#18181B] tabular-nums">
                    {selectedPin.closingTime}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5EFF4]/70 p-3">
                  <div className="flex items-center gap-1 text-[11px] font-medium text-[#18181B]/55">
                    <Recycle className="h-3.5 w-3.5 text-[#16A34A]" />
                    <span>{t.reusedFixtures}</span>
                  </div>
                  <p className="mt-1 text-base font-bold text-[#16A34A] tabular-nums">
                    {selectedPin.esgReuseCount}
                  </p>
                </div>
              </div>

              {/* Time Slot Selector */}
              <div className="mt-5">
                <p className="text-xs font-semibold text-[#18181B]/60 mb-2">{t.chooseSlotTime}</p>
                <div className="grid grid-cols-3 gap-2">
                  {selectedPin.availableSlots.map((slot) => {
                    const isPicked = activeSlotTime === slot;
                    const isSlotLocked = confirmedReservations[selectedPin.id] === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() =>
                          setSelectedSlots((prev) => ({ ...prev, [selectedPin.id]: slot }))
                        }
                        className={`min-h-[42px] rounded-xl px-3 py-2 text-xs sm:text-sm font-bold tabular-nums transition-all border ${
                          isPicked
                            ? isSlotLocked
                              ? 'bg-[#16A34A]/10 border-[#16A34A] text-[#16A34A]'
                              : 'bg-[#E85A9C]/10 border-[#E85A9C] text-[#E85A9C]'
                            : 'bg-white border-[#EAE2E8] text-[#18181B]/75 hover:border-[#18181B]/30'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary Reserve / Confirmed CTA */}
              <button
                type="button"
                onClick={handleReserveOrOpenQr}
                className={`mt-5 w-full min-h-[52px] rounded-full px-6 py-3.5 text-base font-bold text-white shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 ${
                  isCurrentSlotConfirmed
                    ? 'bg-[#16A34A] hover:bg-[#15803D]'
                    : 'bg-[#18181B] hover:bg-[#27272A]'
                }`}
              >
                {isCurrentSlotConfirmed ? (
                  <>
                    <Check className="h-5 w-5 stroke-[2.75]" />
                    <span>{t.slotConfirmedBtn(activeSlotTime)}</span>
                  </>
                ) : (
                  <span>{t.reserveSlotBtn(activeSlotTime)}</span>
                )}
              </button>

              {isCurrentSlotConfirmed && (
                <button
                  type="button"
                  onClick={handleReserveOrOpenQr}
                  className="mt-2.5 w-full min-h-[44px] rounded-full bg-[#F5EFF4] px-4 py-2.5 text-sm font-semibold text-[#18181B] hover:bg-[#EAE2E8] transition-colors flex items-center justify-center gap-2"
                >
                  <QrCode className="h-4 w-4 text-[#E85A9C]" />
                  <span>{t.viewQrPass}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB B: NEAR YOU & WISHLIST (NEVER MISS A LAST DAY)               */}
      {/* ================================================================ */}
      {activeTab === 'wishlist' && (
        <div className="mt-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
                {t.wishlistTitle}
              </h1>
              <p className="mt-1 text-sm text-[#18181B]/65 max-w-2xl">{t.wishlistSub}</p>
            </div>

            {/* Filter Segmented Control */}
            <div className="inline-flex items-center gap-1 rounded-xl bg-[#F5EFF4] p-1 self-start">
              {(
                [
                  { id: 'all', label: t.filterAll },
                  { id: 'saved', label: `${t.filterSaved} (${savedIds.length})` },
                  { id: 'ending', label: t.filterEnding },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setWishlistFilter(f.id)}
                  className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    wishlistFilter === f.id
                      ? 'bg-white text-[#18181B] shadow-xs'
                      : 'text-[#18181B]/65 hover:text-[#18181B]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredEndingPopups.length === 0 ? (
            <div className="rounded-3xl bg-[#F5EFF4] p-10 text-center">
              <Heart className="mx-auto h-9 w-9 text-[#E85A9C]/60" />
              <h2 className="mt-3 text-lg font-bold text-[#18181B]">{t.emptyWishlistTitle}</h2>
              <p className="mt-1 text-sm text-[#18181B]/65">{t.emptyWishlistDesc}</p>
              <button
                type="button"
                onClick={() => setWishlistFilter('all')}
                className="mt-4 inline-flex min-h-[42px] items-center rounded-full bg-[#18181B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#27272A] transition-colors"
              >
                {t.browseAllBtn}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredEndingPopups.map((popup) => {
                const isSaved = savedIds.includes(popup.id);
                const remaining = Math.max(0, popup.initialSecondsRemaining - elapsedSeconds);
                const isFinalHours = popup.id === 'night-market-wish';

                return (
                  <article
                    key={popup.id}
                    className={`rounded-3xl border p-5 sm:p-6 transition-all ${
                      popup.featured
                        ? 'bg-[#F5EFF4] border-[#E85A9C]/35'
                        : 'bg-white border-[#EAE2E8] hover:border-[#E85A9C]/40'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-extrabold tracking-wide uppercase ${
                            isFinalHours
                              ? 'bg-[#18181B] text-[#E85A9C]'
                              : 'bg-[#16A34A] text-white'
                          }`}
                        >
                          {popup.endsInBadge[lang]}
                        </span>
                        <span className="text-xs font-medium text-[#18181B]/55">
                          {popup.category[lang]}
                        </span>
                      </div>

                      {/* Interactive Heart Wishlist Button */}
                      <button
                        type="button"
                        onClick={() => handleToggleWishlist(popup.id)}
                        aria-pressed={isSaved}
                        aria-label={
                          isSaved
                            ? `Remove ${popup.name[lang]} from wishlist`
                            : `Save ${popup.name[lang]} to wishlist`
                        }
                        className={`flex h-11 w-11 items-center justify-center rounded-full transition-all shrink-0 ${
                          isSaved
                            ? 'bg-[#E85A9C] text-white shadow-sm scale-105'
                            : 'bg-white border border-[#EAE2E8] text-[#18181B]/60 hover:text-[#E85A9C] hover:border-[#E85A9C]/40'
                        }`}
                      >
                        <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-4">
                      <h2 className="text-xl font-extrabold tracking-tight text-[#18181B]">
                        {popup.name[lang]}
                      </h2>
                      <p className="mt-1 text-sm font-medium text-[#18181B]/65">
                        {popup.location[lang]} · {popup.lastDayLabel[lang]}
                      </p>
                      <p className="mt-2.5 text-sm text-[#18181B]/80">{popup.perks[lang]}</p>
                    </div>

                    {/* Live Ticking Countdown Bar */}
                    <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 border border-[#EAE2E8]">
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#18181B]/60">
                        <Clock className="h-4 w-4 text-[#E85A9C]" />
                        <span>{lang === 'en' ? 'Time left' : '남은 시간'}</span>
                      </div>
                      <span className="font-mono text-base sm:text-lg font-bold text-[#18181B] tabular-nums">
                        {formatCountdownFull(remaining, lang)}
                      </span>
                    </div>

                    {/* Quick jump to Mystery Drop if it's the Night Market pop-up */}
                    {isFinalHours && (
                      <button
                        type="button"
                        onClick={() => onSelectTab('mystery')}
                        className="mt-3 w-full min-h-[42px] rounded-xl bg-[#18181B] px-4 py-2 text-xs font-bold text-white hover:bg-[#27272A] transition-colors flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="h-3.5 w-3.5 text-[#E85A9C]" />
                        <span>
                          {lang === 'en'
                            ? 'Open Final-Hours Mystery Drop →'
                            : '마감 미스터리 드롭 바로가기 →'}
                        </span>
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB C: MYSTERY DROP (FINAL-HOURS FLASH DEAL — SCREENSHOT 2)      */}
      {/* ================================================================ */}
      {activeTab === 'mystery' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Column: Dark Alert Header + Large Circular Countdown Ring */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#EAE2E8] p-5 sm:p-6 shadow-sm flex flex-col justify-between">
            {/* Dark Charcoal Alert Banner (Matches Screenshot 2 top banner) */}
            <div className="rounded-2xl bg-[#18181B] px-4 py-3.5 flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E85A9C] text-white font-extrabold text-xl shrink-0">
                !
              </div>
              <div className="min-w-0">
                <p className="text-xs font-extrabold tracking-wide text-[#E85A9C] uppercase">
                  {t.mysteryAlertTitle}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-white">
                  {t.mysteryAlertBody}
                </p>
              </div>
            </div>

            {/* Large Pink Circular Progress Countdown Timer */}
            <div className="my-7 flex flex-col items-center justify-center">
              <div className="relative flex items-center justify-center">
                <svg
                  width="224"
                  height="224"
                  viewBox="0 0 224 224"
                  className="-rotate-90"
                  aria-label={`${formatHms(mysteryRemaining)} ${t.untilClose}`}
                >
                  {/* Soft lavender-gray track */}
                  <circle
                    cx="112"
                    cy="112"
                    r={ringRadius}
                    fill="none"
                    stroke="#EAE2E8"
                    strokeWidth="16"
                  />
                  {/* Vibrant pink progress ring */}
                  <circle
                    cx="112"
                    cy="112"
                    r={ringRadius}
                    fill="none"
                    stroke="#E85A9C"
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringDashOffset}
                    className="transition-all duration-700"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18181B] tabular-nums">
                    {formatHms(mysteryRemaining)}
                  </span>
                  <span className="mt-1 text-sm font-medium text-[#18181B]/55">{t.untilClose}</span>
                </div>
              </div>

              {/* Sync indicator if Brand Dashboard Flash Clearance toggle is active */}
              {flashSaleLiveFromBrand && (
                <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#16A34A]/12 px-3.5 py-1.5 text-xs font-bold text-[#16A34A]">
                  <span className="h-2 w-2 rounded-full bg-[#16A34A]" />
                  <span>
                    {lang === 'en'
                      ? 'Synced with Brand Flash Clearance (23 items live)'
                      : '브랜드 마감 클리어런스 실시간 연동됨 (23개 품목)'}
                  </span>
                </div>
              )}
            </div>

            {/* Floating status pills row on mobile */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <FloatingStatusPill dotColor="green" text={t.finalHoursUnlocked} />
            </div>
          </div>

          {/* Right Column: POS Stock Badge, Pink & Green Mystery Gift Box, Claim CTA */}
          <div className="lg:col-span-6 rounded-3xl bg-[#F5EFF4] border border-[#EAE2E8] p-6 sm:p-7 flex flex-col justify-between">
            <div>
              {/* POS-Verified Stock Badge */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#18181B] shadow-xs border border-[#EAE2E8]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
                  <span className="tabular-nums">{t.boxesLeftBadge(boxesLeft)}</span>
                </span>
                <span className="text-xs font-semibold text-[#18181B]/55">{t.posVerified}</span>
              </div>

              {/* Iconic Pink-and-Green Mystery Gift Box Graphic (Faithful to Screenshot 2) */}
              <div className="my-7 flex items-center justify-center">
                <div className="relative flex h-44 w-56 items-center justify-center rounded-3xl bg-white/85 border border-white shadow-xs">
                  <svg
                    viewBox="0 0 180 140"
                    className="h-36 w-44"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Pink and green RE:POP mystery gift box"
                  >
                    {/* Subtle shadow beneath box */}
                    <ellipse cx="98" cy="126" rx="44" ry="7" fill="#18181B" opacity="0.08" />

                    {/* Tilted popping lid (pink with emerald green band — exact screenshot 2 motif!) */}
                    <g transform="translate(22, 46) rotate(-36)">
                      <rect x="0" y="0" width="66" height="19" rx="6" fill="#E85A9C" />
                      <rect x="26" y="0" width="14" height="19" fill="#16A34A" />
                    </g>

                    {/* Pink box base with vertical emerald green ribbon */}
                    <rect x="64" y="54" width="70" height="66" rx="8" fill="#E85A9C" />
                    <rect x="92" y="54" width="14" height="66" fill="#16A34A" />

                    {/* Playful sparkle accents above open box */}
                    <circle cx="99" cy="34" r="4" fill="#16A34A" opacity="0.85" />
                    <circle cx="118" cy="42" r="3" fill="#E85A9C" opacity="0.7" />
                  </svg>
                </div>
              </div>

              {/* Copy block */}
              <div className="text-center">
                <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[#18181B] text-balance">
                  {t.mysteryHeadline}
                </h2>
                <p className="mt-2 text-sm text-[#18181B]/65 max-w-md mx-auto leading-relaxed">
                  {t.mysterySub}
                </p>
              </div>
            </div>

            {/* Claim Action + Pickup Policy Note */}
            <div className="mt-6">
              <button
                type="button"
                onClick={handleClaimMysteryDrop}
                disabled={boxesLeft === 0 && !mysteryClaimedCode}
                className={`w-full min-h-[54px] rounded-full px-6 py-3.5 text-base font-bold text-white shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 ${
                  mysteryClaimedCode
                    ? 'bg-[#16A34A] hover:bg-[#15803D]'
                    : boxesLeft === 0
                    ? 'bg-[#18181B]/35 cursor-not-allowed'
                    : 'bg-[#E85A9C] hover:bg-[#D14286]'
                }`}
              >
                {mysteryClaimedCode ? (
                  <>
                    <QrCode className="h-5 w-5" />
                    <span>{t.claimedMysteryBtn}</span>
                  </>
                ) : boxesLeft === 0 ? (
                  <span>{t.soldOutBtn}</span>
                ) : (
                  <>
                    <Package className="h-5 w-5" />
                    <span>{t.claimMysteryBtn}</span>
                  </>
                )}
              </button>

              <p className="mt-3 text-center text-xs font-medium text-[#18181B]/60">
                {t.pickupPolicyNote}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
