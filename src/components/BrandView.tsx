import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  Calendar as CalendarIcon,
  Check,
  Leaf,
  MapPin,
  Recycle,
  RotateCcw,
  Sparkles,
  Train,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  CIRCULAR_FIXTURES,
  FORECAST_DAYS,
  HEATMAP_ZONES,
  OPS_CHECKLIST_ITEMS,
  UI_COPY,
  formatKrw,
} from '../data/repopData';
import { BrandTab, CircularFixture, Language } from '../types';
import { FloatingStatusPill } from './RepopLogo';

interface BrandViewProps {
  activeTab: BrandTab;
  onSelectTab: (tab: BrandTab) => void;
  lang: Language;
  onShowToast: (message: string, icon?: 'heart' | 'check') => void;
  flashSaleLive: boolean;
  onToggleFlashSale: () => void;
  onPreviewMysteryDrop: () => void;
}

const DEFAULT_SELECTED_DAYS = [12, 13, 14, 15, 16, 17, 18];

/** Clean architectural fixture SVGs for the 2x2 circular Pop-up in a Box grid */
const FixtureGraphic: React.FC<{ type: CircularFixture['iconType']; selected: boolean }> = ({
  type,
  selected,
}) => {
  const accent = selected ? '#E85A9C' : '#18181B';
  const secondary = selected ? '#16A34A' : '#A1A1AA';

  if (type === 'wall') {
    return (
      <svg viewBox="0 0 80 56" className="h-12 w-16" fill="none" aria-hidden="true">
        <rect x="8" y="8" width="20" height="40" rx="3" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
        <rect x="30" y="8" width="20" height="40" rx="3" fill="#F5EFF4" stroke={accent} strokeWidth="2" />
        <rect x="52" y="8" width="20" height="40" rx="3" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
        <circle cx="29" cy="18" r="2" fill={secondary} />
        <circle cx="29" cy="38" r="2" fill={secondary} />
        <circle cx="51" cy="18" r="2" fill={secondary} />
        <circle cx="51" cy="38" r="2" fill={secondary} />
      </svg>
    );
  }
  if (type === 'shelf') {
    return (
      <svg viewBox="0 0 80 56" className="h-12 w-16" fill="none" aria-hidden="true">
        <line x1="16" y1="8" x2="16" y2="50" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <line x1="64" y1="8" x2="64" y2="50" stroke={accent} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="13" y="14" width="54" height="4.5" rx="2" fill={accent} />
        <rect x="13" y="27" width="54" height="4.5" rx="2" fill={accent} />
        <rect x="13" y="40" width="54" height="4.5" rx="2" fill={accent} />
        <rect x="24" y="8" width="10" height="6" rx="1.5" fill={secondary} />
        <rect x="46" y="20" width="11" height="7" rx="1.5" fill={secondary} opacity="0.8" />
      </svg>
    );
  }
  if (type === 'stools') {
    return (
      <svg viewBox="0 0 80 56" className="h-12 w-16" fill="none" aria-hidden="true">
        {[14, 34, 54].map((x, idx) => (
          <g key={x}>
            <rect
              x={x}
              y={idx === 1 ? 14 : 20}
              width="16"
              height="6"
              rx="3"
              fill={idx === 1 ? secondary : accent}
            />
            <line x1={x + 3} y1={idx === 1 ? 20 : 26} x2={x + 1} y2="48" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            <line x1={x + 13} y1={idx === 1 ? 20 : 26} x2={x + 15} y2="48" stroke={accent} strokeWidth="2" strokeLinecap="round" />
            <line x1={x + 2} y1="36" x2={x + 14} y2="36" stroke={accent} strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 80 56" className="h-12 w-16" fill="none" aria-hidden="true">
      <rect x="10" y="18" width="60" height="30" rx="5" fill="#FFFFFF" stroke={accent} strokeWidth="2" />
      <rect x="8" y="14" width="64" height="7" rx="3" fill={accent} />
      <rect x="22" y="27" width="36" height="14" rx="3" fill="#F5EFF4" />
      <rect x="52" y="8" width="12" height="6" rx="1.5" fill={secondary} />
    </svg>
  );
};

export const BrandView: React.FC<BrandViewProps> = ({
  activeTab,
  onSelectTab,
  lang,
  onShowToast,
  flashSaleLive,
  onToggleFlashSale,
  onPreviewMysteryDrop,
}) => {
  const t = UI_COPY[lang];

  // Tab A: AI Footfall Predictor state
  const [selectedDayKey, setSelectedDayKey] = useState<string>('sat');
  const [selectedZoneId, setSelectedZoneId] = useState<string>('yeonmujang');

  // Tab B: Book Space & Ops state
  const [selectedDates, setSelectedDates] = useState<number[]>(DEFAULT_SELECTED_DAYS);
  const [checkedOps, setCheckedOps] = useState<Record<string, boolean>>({
    'space-booked': true,
    'popup-permit': true,
    'staff-team': true,
    vendors: true,
  });

  // Tab C: Pop-up in a Box & Flash Clearance state
  const [selectedFixtureIds, setSelectedFixtureIds] = useState<string[]>(
    CIRCULAR_FIXTURES.map((f) => f.id)
  );
  const [kitRented, setKitRented] = useState<boolean>(true);

  // Derived Tab A metrics
  const activeDay = FORECAST_DAYS.find((d) => d.key === selectedDayKey) ?? FORECAST_DAYS[5];
  const activeZone = HEATMAP_ZONES.find((z) => z.id === selectedZoneId) ?? HEATMAP_ZONES[0];

  // Combine zone + day for live rent & traffic responsiveness
  const dayFactor = activeDay.index / 95;
  const computedRent = Math.min(
    activeZone.capRentKrw,
    Math.max(
      activeZone.floorRentKrw,
      Math.round((activeZone.dynamicRentKrw * (0.85 + 0.15 * dayFactor)) / 50000) * 50000
    )
  );
  // Keep exact ₩6,000,000 when default Saturday + Yeonmujang-gil
  const displayRent =
    selectedDayKey === 'sat' && selectedZoneId === 'yeonmujang'
      ? 6000000
      : computedRent;
  const rentPctInRange =
    ((displayRent - activeZone.floorRentKrw) /
      Math.max(1, activeZone.capRentKrw - activeZone.floorRentKrw)) *
    100;

  // Derived Tab B metrics
  const sortedDates = [...selectedDates].sort((a, b) => a - b);
  const dateRangeLabel =
    sortedDates.length === 0
      ? lang === 'en'
        ? 'Select dates'
        : '날짜 선택'
      : sortedDates.length === 1
      ? lang === 'en'
        ? `Dec ${sortedDates[0]}`
        : `12월 ${sortedDates[0]}일`
      : lang === 'en'
      ? `Dec ${sortedDates[0]}–${sortedDates[sortedDates.length - 1]}`
      : `12월 ${sortedDates[0]}–${sortedDates[sortedDates.length - 1]}일`;

  const completedOpsCount = OPS_CHECKLIST_ITEMS.filter((item) => checkedOps[item.id]).length;

  const handleToggleCalendarDate = (day: number) => {
    setSelectedDates((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b)
    );
  };

  const handleToggleOps = (id: string, label: string) => {
    setCheckedOps((prev) => {
      const next = !prev[id];
      onShowToast(
        next
          ? lang === 'en'
            ? `${label} marked complete`
            : `${label} 완료 처리되었습니다`
          : lang === 'en'
          ? `${label} unchecked`
          : `${label} 체크 해제되었습니다`,
        'check'
      );
      return { ...prev, [id]: next };
    });
  };

  // Derived Tab C metrics
  const selectedFixtures = CIRCULAR_FIXTURES.filter((f) => selectedFixtureIds.includes(f.id));
  const totalWasteSavedKg = selectedFixtures.reduce((acc, f) => acc + f.wasteSavedKg, 0);
  const totalCostSavedPct = selectedFixtures.reduce((acc, f) => acc + f.costSavedPct, 0);
  const totalRentalKrw = selectedFixtures.reduce((acc, f) => acc + f.rentalPriceKrw, 0);
  const totalNewBuildKrw = selectedFixtures.reduce((acc, f) => acc + f.newBuildPriceKrw, 0);

  const handleToggleFixture = (id: string) => {
    setSelectedFixtureIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (next.length === 0) setKitRented(false);
      return next;
    });
  };

  const handleToggleRentKit = () => {
    if (selectedFixtureIds.length === 0) return;
    setKitRented((prev) => {
      const next = !prev;
      onShowToast(
        next
          ? lang === 'en'
            ? `Circular kit rented (${selectedFixtureIds.length} fixtures · ${totalWasteSavedKg} kg waste saved)`
            : `순환 키트 대여 확정 (${selectedFixtureIds.length}종 · 폐기물 ${totalWasteSavedKg} kg 절감)`
          : lang === 'en'
          ? 'Circular kit reservation paused'
          : '순환 키트 대여가 일시 해제되었습니다',
        'check'
      );
      return next;
    });
  };

  const tabs: { id: BrandTab; label: string; icon: React.ReactNode }[] = [
    { id: 'footfall', label: t.brandTabs.footfall, icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'booking', label: t.brandTabs.booking, icon: <CalendarIcon className="h-4 w-4" /> },
    { id: 'circular', label: t.brandTabs.circular, icon: <Recycle className="h-4 w-4" /> },
  ];

  // December 2026 starts on Tuesday (index 1 in Mon..Sun grid)
  const decLeadingBlanks = 1;
  const decDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const weekdayHeaders =
    lang === 'en' ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['월', '화', '수', '목', '금', '토', '일'];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Sub-tab Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#EAE2E8]">
        <div
          className="inline-flex items-center gap-1.5 rounded-2xl bg-[#F5EFF4] p-1.5 overflow-x-auto max-w-full"
          role="tablist"
          aria-label={t.brandMode}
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
              </button>
            );
          })}
        </div>

        {/* Floating Status Pills */}
        <div className="hidden md:flex items-center gap-2.5">
          {activeTab === 'footfall' && (
            <>
              <FloatingStatusPill
                dotColor="pink"
                text={t.aiForecastPill(
                  lang === 'en' ? activeDay.fullEn.slice(0, 3) : activeDay.shortKr,
                  activeDay.peakWindow
                )}
              />
              <FloatingStatusPill dotColor="green" text={t.highTrafficPill} />
            </>
          )}
          {activeTab === 'booking' && (
            <>
              <FloatingStatusPill dotColor="pink" text={`Space #4 · ${dateRangeLabel}`} />
              {checkedOps['popup-permit'] && (
                <FloatingStatusPill dotColor="green" text={`✓ ${t.permitApprovedPill}`} />
              )}
            </>
          )}
          {activeTab === 'circular' && (
            <>
              <FloatingStatusPill
                dotColor="pink"
                text={t.fixturesReusedPill(selectedFixtureIds.length)}
              />
              {flashSaleLive && (
                <FloatingStatusPill
                  dotColor="green"
                  text={lang === 'en' ? 'Flash sale live · 23 items' : '플래시 세일 진행 중 · 23개'}
                />
              )}
            </>
          )}
        </div>
      </div>

      {/* ================================================================ */}
      {/* TAB A: AI FOOTFALL PREDICTOR (SCREENSHOT 4)                      */}
      {/* ================================================================ */}
      {activeTab === 'footfall' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Interactive Seongsu Heatmap + Dark Banner */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#EAE2E8] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl font-extrabold tracking-tight text-[#18181B]">
                  {t.footfallTitle}
                </h1>
                <span className="inline-flex items-center justify-center rounded-full bg-[#16A34A] px-2.5 py-0.5 text-xs font-extrabold text-white">
                  {t.aiBadge}
                </span>
              </div>
              <span className="text-xs font-semibold text-[#18181B]/50 tabular-nums">
                {activeDay.visitorsEstimate} {lang === 'en' ? 'est. passers' : '예상 유동'}
              </span>
            </div>

            {/* Stylized Seongsu Street Heatmap matching Screenshot 4 */}
            <div className="relative rounded-2xl bg-white overflow-hidden border border-[#F5EFF4] aspect-[4/3.6]">
              <svg
                viewBox="0 0 440 396"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  {/* Soft Pink-to-Amber radial heat gradient matching Screenshot 4 */}
                  <radialGradient
                    id="repopHeatPink"
                    cx={`${activeZone.cx}%`}
                    cy={`${activeZone.cy}%`}
                    r="44%"
                  >
                    <stop offset="0%" stopColor="#E85A9C" stopOpacity={0.35 + 0.35 * dayFactor} />
                    <stop offset="48%" stopColor="#E85A9C" stopOpacity={0.22 + 0.2 * dayFactor} />
                    <stop offset="78%" stopColor="#F59E0B" stopOpacity={0.16 + 0.14 * dayFactor} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient
                    id="repopHeatWarm"
                    cx={`${Math.min(82, activeZone.cx + 12)}%`}
                    cy={`${Math.min(84, activeZone.cy + 18)}%`}
                    r="30%"
                  >
                    <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.25 + 0.2 * dayFactor} />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </radialGradient>
                </defs>

                <rect width="440" height="396" fill="#FFFFFF" />
                {/* City Blocks */}
                <rect x="14" y="14" width="114" height="122" rx="14" fill="#F5EFF4" />
                <rect x="148" y="14" width="278" height="122" rx="14" fill="#F5EFF4" />
                <rect x="14" y="156" width="412" height="176" rx="16" fill="#F5EFF4" />
                <rect x="14" y="348" width="190" height="38" rx="10" fill="#F5EFF4" />
                <rect x="224" y="348" width="202" height="38" rx="10" fill="#F5EFF4" />

                {/* Heatmap Radial Overlay */}
                <rect width="440" height="396" fill="url(#repopHeatPink)" />
                <rect width="440" height="396" fill="url(#repopHeatWarm)" />
              </svg>

              {/* Clickable Alley Zones with Emerald Green Target Ring on active zone */}
              {HEATMAP_ZONES.map((zone) => {
                const isSelected = zone.id === activeZone.id;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    style={{ left: `${zone.cx}%`, top: `${zone.cy}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center focus:outline-none group"
                    aria-pressed={isSelected}
                    aria-label={zone.name[lang]}
                  >
                    {isSelected ? (
                      <span className="relative flex h-24 w-24 sm:h-28 sm:w-28 items-center justify-center rounded-full border-[4px] border-[#16A34A] bg-[#16A34A]/6 transition-all duration-200">
                        <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-[#18181B] shadow-xs whitespace-nowrap">
                          {zone.bestSpace[lang]}
                        </span>
                      </span>
                    ) : (
                      <span className="flex flex-col items-center gap-1">
                        <span className="h-4 w-4 rounded-full bg-white border-2 border-[#E85A9C] shadow-sm group-hover:scale-125 transition-transform" />
                        <span className="rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-[#18181B]/75 whitespace-nowrap shadow-xs">
                          {zone.name[lang]}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Dark Charcoal Alley Peak Banner (exact Screenshot 4 styling) */}
              <div className="absolute bottom-3 left-3 right-3 rounded-2xl bg-[#18181B] px-4 py-3 flex items-center justify-between gap-2 shadow-lg">
                <span className="text-xs sm:text-sm font-semibold text-white truncate">
                  {activeZone.name[lang]} ·{' '}
                  {lang === 'en' ? activeDay.fullEn.slice(0, 3) : activeDay.shortKr}{' '}
                  {activeDay.peakWindow}
                </span>
                <span
                  className={`text-xs sm:text-sm font-extrabold tracking-wide shrink-0 ${
                    activeDay.level === 'HIGH' ? 'text-[#E85A9C]' : 'text-[#16A34A]'
                  }`}
                >
                  {activeDay.level}
                </span>
              </div>
            </div>

            {/* Alley quick-switch tabs */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {HEATMAP_ZONES.map((zone) => (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneId(zone.id)}
                  className={`min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    zone.id === activeZone.id
                      ? 'bg-[#F5EFF4] text-[#18181B] ring-1 ring-[#E85A9C]'
                      : 'bg-white border border-[#EAE2E8] text-[#18181B]/65 hover:text-[#18181B]'
                  }`}
                >
                  {zone.name[lang]} ({zone.bestSpace[lang]})
                </button>
              ))}
            </div>
          </div>

          {/* Right: Weekly Bar Chart + Transit/Social Metrics + Green Recommendation Card */}
          <div className="lg:col-span-6 space-y-5">
            {/* Weekly Bar Chart Card (M T W T F S S with Saturday highlighted in pink) */}
            <div className="rounded-3xl bg-white border border-[#EAE2E8] p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#18181B]">
                    {lang === 'en' ? 'Weekly footfall curve' : '요일별 유동인구 예측'}
                  </h2>
                  <p className="text-xs text-[#18181B]/55 mt-0.5">
                    {lang === 'en'
                      ? 'Click any day to simulate conversion & dynamic rent'
                      : '요일을 클릭해 예상 전환율과 탄력 임대료를 확인하세요'}
                  </p>
                </div>
                <span className="rounded-full bg-[#F5EFF4] px-3 py-1 text-xs font-bold text-[#E85A9C] tabular-nums">
                  {lang === 'en' ? activeDay.fullEn : activeDay.fullKr}
                </span>
              </div>

              <div className="mt-6 grid grid-cols-7 gap-2.5 sm:gap-3 items-end h-40">
                {FORECAST_DAYS.map((day) => {
                  const isSelected = day.key === activeDay.key;
                  return (
                    <button
                      key={day.key}
                      type="button"
                      onClick={() => setSelectedDayKey(day.key)}
                      className="group flex flex-col items-center justify-end h-full focus:outline-none"
                      aria-pressed={isSelected}
                      aria-label={`${lang === 'en' ? day.fullEn : day.fullKr}: ${day.visitorsEstimate}`}
                    >
                      <span
                        className={`mb-1.5 text-[11px] font-bold tabular-nums transition-opacity ${
                          isSelected
                            ? 'text-[#E85A9C] opacity-100'
                            : 'text-[#18181B]/45 opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {day.index}
                      </span>
                      <div className="w-full flex items-end justify-center h-28">
                        <div
                          style={{ height: `${day.index}%` }}
                          className={`w-full max-w-[38px] rounded-xl transition-all duration-200 ${
                            isSelected
                              ? 'bg-[#E85A9C] shadow-sm'
                              : 'bg-[#EAE2E8] group-hover:bg-[#E85A9C]/45'
                          }`}
                        />
                      </div>
                      <span
                        className={`mt-2 text-xs font-bold ${
                          isSelected ? 'text-[#E85A9C]' : 'text-[#18181B]/55'
                        }`}
                      >
                        {lang === 'en' ? day.shortEn : day.shortKr}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Transit & Social Trend Metrics */}
              <div className="mt-6 pt-5 border-t border-[#F5EFF4] grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#F5EFF4] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]/60">
                    <Train className="h-3.5 w-3.5 text-[#E85A9C]" />
                    <span className="truncate">{t.subwayExitsLabel}</span>
                  </div>
                  <p className="mt-1.5 text-base sm:text-lg font-extrabold text-[#18181B] tabular-nums">
                    {activeDay.subwayExits}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5EFF4] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]/60">
                    <Sparkles className="h-3.5 w-3.5 text-[#E85A9C]" />
                    <span className="truncate">{t.socialVelocityLabel}</span>
                  </div>
                  <p className="mt-1.5 text-base sm:text-lg font-extrabold text-[#16A34A] tabular-nums">
                    {activeDay.socialMentions}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F5EFF4] p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#18181B]/60">
                    <MapPin className="h-3.5 w-3.5 text-[#18181B]/60" />
                    <span className="truncate">{t.avgDwellLabel}</span>
                  </div>
                  <p className="mt-1.5 text-base sm:text-lg font-extrabold text-[#18181B] tabular-nums">
                    {activeZone.avgDwell}
                  </p>
                </div>
              </div>
            </div>

            {/* Emerald Green Recommendation Card (Screenshot 4 bottom card + Dynamic Rent Guardrails) */}
            <div className="rounded-3xl bg-[#16A34A] p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-white/80">
                    {t.bestMatchLabel} {activeZone.bestSpace[lang]}
                  </p>
                  <h3 className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight">
                    {t.bestMatchLabel} {activeZone.bestSpace[lang]} · {t.projectedConversion}{' '}
                    <span className="tabular-nums">{activeDay.conversionLift}</span>
                  </h3>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-white/14 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-white/85">
                    {t.dynamicWeekendRent}
                  </span>
                  <span className="font-mono text-2xl font-extrabold tabular-nums text-white">
                    {formatKrw(displayRent)}
                  </span>
                </div>

                {/* Owner-set floor/cap guardrail visualization */}
                <div className="mt-3">
                  <div className="h-2 w-full rounded-full bg-white/25 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${Math.min(100, Math.max(8, rentPctInRange))}%` }}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] font-medium text-white/80 tabular-nums">
                    <span>
                      {t.floorLabel}: {formatKrw(activeZone.floorRentKrw)}
                    </span>
                    <span className="hidden sm:inline text-white/75">{t.ownerGuardrails}</span>
                    <span>
                      {t.capLabel}: {formatKrw(activeZone.capRentKrw)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectTab('booking')}
                className="mt-4 w-full min-h-[46px] rounded-full bg-white px-5 py-3 text-sm font-extrabold text-[#16A34A] hover:bg-[#F5EFF4] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                <span>{t.bookThisSpaceBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB B: BOOK SPACE & OPS (SCREENSHOT 3)                           */}
      {/* ================================================================ */}
      {activeTab === 'booking' && (
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Space #4 Card + Interactive December 2026 Calendar */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#EAE2E8] p-5 sm:p-6 shadow-sm">
            <div className="mb-4">
              <h1 className="text-2xl font-extrabold tracking-tight text-[#18181B]">
                {t.bookSpaceTitle}
              </h1>
              <p className="mt-1 text-sm text-[#18181B]/65">{t.bookSpaceSub}</p>
            </div>

            {/* Space #4 Detail Card (matches Screenshot 3 lavender card) */}
            <div className="rounded-2xl bg-[#F5EFF4] p-4 flex items-center gap-4">
              {/* Crisp Architectural Storefront Thumbnail SVG */}
              <div className="h-16 w-20 rounded-xl bg-white border border-[#EAE2E8] overflow-hidden shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 88 68" className="h-full w-full" fill="none" aria-label="Space #4 Seongsu-ro storefront">
                  <rect width="88" height="68" fill="#E8E4DF" />
                  {/* Upper Seongsu brick facade */}
                  <rect x="0" y="0" width="88" height="20" fill="#B5A89C" />
                  <rect x="6" y="4" width="24" height="10" rx="2" fill="#FFFFFF" opacity="0.7" />
                  {/* Ground floor glass pop-up showcase */}
                  <rect x="8" y="22" width="72" height="36" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
                  <rect x="14" y="28" width="20" height="24" fill="#F5EFF4" />
                  <rect x="38" y="28" width="18" height="24" fill="#E85A9C" opacity="0.22" />
                  <rect x="60" y="28" width="14" height="30" fill="#16A34A" opacity="0.22" />
                  {/* Awning accent */}
                  <rect x="6" y="19" width="76" height="4" rx="1" fill="#18181B" />
                  {/* Sidewalk */}
                  <rect x="0" y="58" width="88" height="10" fill="#D4CFC9" />
                </svg>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-extrabold text-[#18181B]">
                    {lang === 'en' ? 'Space #4' : '스페이스 #4'}
                  </h2>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#E85A9C] tabular-nums">
                    {sortedDates.length} {lang === 'en' ? 'days' : '일'}
                  </span>
                </div>
                <p className="text-sm font-medium text-[#18181B]/60">{t.spaceCardMeta}</p>
                <p className="mt-0.5 text-xs font-semibold text-[#16A34A] tabular-nums">
                  {formatKrw(Math.round((6000000 / 7) * Math.max(1, sortedDates.length)))} ·{' '}
                  {dateRangeLabel}
                </p>
              </div>
            </div>

            {/* Interactive December 2026 Calendar (Screenshot 3 exact layout) */}
            <div className="mt-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-base font-extrabold text-[#18181B]">{t.decemberTitle}</h3>
                <button
                  type="button"
                  onClick={() => setSelectedDates(DEFAULT_SELECTED_DAYS)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#18181B]/60 hover:bg-[#F5EFF4] hover:text-[#18181B] transition-colors"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.resetDatesBtn}</span>
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
                {weekdayHeaders.map((w, idx) => (
                  <div key={`${w}-${idx}`} className="text-xs font-semibold text-[#18181B]/45 py-1">
                    {w}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: decLeadingBlanks }).map((_, i) => (
                  <div key={`blank-${i}`} aria-hidden="true" />
                ))}
                {decDays.map((day) => {
                  const isSelected = selectedDates.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleToggleCalendarDate(day)}
                      aria-pressed={isSelected}
                      className={`h-11 rounded-xl text-sm font-bold tabular-nums transition-all flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#E85A9C] text-white shadow-xs hover:bg-[#D14286]'
                          : 'bg-white text-[#18181B] hover:bg-[#F5EFF4]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Interactive Green-Checked Operational Checklist */}
          <div className="lg:col-span-6 rounded-3xl bg-white border border-[#EAE2E8] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#F5EFF4]">
              <div>
                <h2 className="text-lg font-extrabold text-[#18181B]">{t.opsChecklistHeading}</h2>
                <p className="text-xs text-[#18181B]/55 mt-0.5">
                  {lang === 'en'
                    ? 'Click any operational milestone to toggle status'
                    : '각 운영 항목을 클릭해 준비 상태를 전환할 수 있습니다'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A]/12 px-3 py-1 text-xs font-extrabold text-[#16A34A] tabular-nums whitespace-nowrap">
                <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                {t.opsReadyCount(completedOpsCount, OPS_CHECKLIST_ITEMS.length)}
              </span>
            </div>

            {/* Interactive Checklist Rows matching Screenshot 3 */}
            <div className="divide-y divide-[#F5EFF4] mt-1">
              {OPS_CHECKLIST_ITEMS.map((item) => {
                const isDone = Boolean(checkedOps[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleToggleOps(item.id, item.label[lang])}
                    aria-pressed={isDone}
                    className="w-full py-4 px-2 -mx-2 rounded-2xl hover:bg-[#F5EFF4]/60 transition-colors flex items-start gap-3.5 text-left"
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full shrink-0 transition-colors ${
                        isDone
                          ? 'bg-[#16A34A] text-white'
                          : 'bg-white border-2 border-[#EAE2E8] text-transparent'
                      }`}
                    >
                      <Check className="h-4 w-4 stroke-[3]" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span
                          className={`text-base font-bold ${
                            isDone ? 'text-[#18181B]' : 'text-[#18181B]/55'
                          }`}
                        >
                          {item.label[lang]}
                        </span>
                        <span
                          className={`text-xs font-semibold ${
                            isDone ? 'text-[#16A34A]' : 'text-[#18181B]/45'
                          }`}
                        >
                          {isDone
                            ? item.statusTag[lang]
                            : lang === 'en'
                            ? 'Pending'
                            : '대기 중'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#18181B]/60 leading-relaxed">
                        {item.detail[lang]}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Summary Launch Banner */}
            <div className="mt-5 rounded-2xl bg-[#F5EFF4] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#E85A9C]">
                  {t.selectedRangeLabel}: {dateRangeLabel}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#18181B]">
                  {completedOpsCount === OPS_CHECKLIST_ITEMS.length
                    ? lang === 'en'
                      ? 'All ops locked — ready for modular load-in'
                      : '모든 운영 준비 완료 — 모듈 집기 반입 가능'
                    : lang === 'en'
                    ? `${OPS_CHECKLIST_ITEMS.length - completedOpsCount} item(s) remaining before launch`
                    : `오픈 전 ${OPS_CHECKLIST_ITEMS.length - completedOpsCount}개 항목 확인 필요`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectTab('circular')}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-full bg-[#18181B] px-4 py-2 text-xs font-bold text-white hover:bg-[#27272A] transition-colors whitespace-nowrap shrink-0"
              >
                <span>{lang === 'en' ? 'Add Circular Kit' : '순환 집기 선택'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================================================================ */}
      {/* TAB C: POP-UP IN A BOX & FLASH CLEARANCE                         */}
      {/* ================================================================ */}
      {activeTab === 'circular' && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Left: 2x2 Interactive Selection Grid of Reusable Circular Fixtures */}
            <div className="lg:col-span-7">
              <div className="mb-4">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
                  {t.circularTitle}
                </h1>
                <p className="mt-1 text-sm text-[#18181B]/65 max-w-2xl">{t.circularSub}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CIRCULAR_FIXTURES.map((fixture) => {
                  const isSelected = selectedFixtureIds.includes(fixture.id);
                  return (
                    <button
                      key={fixture.id}
                      type="button"
                      onClick={() => handleToggleFixture(fixture.id)}
                      aria-pressed={isSelected}
                      className={`group rounded-3xl border p-5 text-left transition-all ${
                        isSelected
                          ? 'bg-[#F5EFF4] border-[#E85A9C] shadow-xs'
                          : 'bg-white border-[#EAE2E8] hover:border-[#18181B]/25'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="rounded-2xl bg-white p-2.5 border border-[#EAE2E8]">
                          <FixtureGraphic type={fixture.iconType} selected={isSelected} />
                        </div>

                        <span
                          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors ${
                            isSelected
                              ? 'bg-[#16A34A] text-white'
                              : 'bg-[#F5EFF4] text-transparent border border-[#EAE2E8]'
                          }`}
                        >
                          <Check className="h-4 w-4 stroke-[3]" />
                        </span>
                      </div>

                      <div className="mt-4">
                        <div className="flex items-center gap-1.5">
                          <h2 className="text-base font-extrabold text-[#18181B]">
                            {fixture.name[lang]}
                          </h2>
                          <span className="text-xs font-bold text-[#16A34A]">
                            · {fixture.badge[lang]}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#18181B]/60">{fixture.spec[lang]}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#EAE2E8]/80 flex items-center justify-between text-xs tabular-nums">
                        <span className="font-bold text-[#18181B]">
                          {formatKrw(fixture.rentalPriceKrw)}
                          <span className="ml-1.5 font-normal line-through text-[#18181B]/40">
                            {formatKrw(fixture.newBuildPriceKrw)}
                          </span>
                        </span>
                        <span className="font-bold text-[#16A34A]">
                          -{fixture.wasteSavedKg} kg
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Circular Impact Calculator + ESG Badge + Rent CTA */}
            <div className="lg:col-span-5 rounded-3xl bg-white border border-[#EAE2E8] p-6 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E85A9C]">
                  <Box className="h-4 w-4" />
                  <span>{lang === 'en' ? 'Circular Impact Calculator' : '순환 임팩트 계산기'}</span>
                </span>
                <span className="rounded-full bg-[#F5EFF4] px-3 py-1 text-xs font-bold text-[#18181B] tabular-nums">
                  {t.fixturesReusedPill(selectedFixtureIds.length)}
                </span>
              </div>

              {/* Big Savings Metric */}
              <div className="mt-5 rounded-2xl bg-[#F5EFF4] p-5">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#18181B] tabular-nums">
                  {t.setupCostSaved(totalCostSavedPct)}
                </p>
                <div className="mt-2 flex items-center justify-between text-xs text-[#18181B]/65 tabular-nums">
                  <span>
                    {lang === 'en' ? 'Circular rental:' : '순환 대여:'}{' '}
                    <strong className="text-[#18181B]">{formatKrw(totalRentalKrw)}</strong>
                  </span>
                  <span>
                    {lang === 'en' ? 'New build:' : '신규 시공:'}{' '}
                    <span className="line-through">{formatKrw(totalNewBuildKrw)}</span>
                  </span>
                </div>
              </div>

              {/* Green ESG Badge */}
              <div className="mt-4 rounded-2xl bg-[#16A34A]/10 border border-[#16A34A]/25 px-4 py-3.5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A] text-white shrink-0">
                  <Leaf className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#16A34A] tabular-nums">
                    {t.esgBadge(totalWasteSavedKg)}
                  </p>
                  <p className="text-xs text-[#18181B]/65">
                    {lang === 'en'
                      ? 'Verified Seongsu Hub circular audit certificate'
                      : '성수 순환 허브 폐기물 절감 인증서 발급'}
                  </p>
                </div>
              </div>

              {/* Kit Rented Primary CTA */}
              <button
                type="button"
                onClick={handleToggleRentKit}
                disabled={selectedFixtureIds.length === 0}
                className={`mt-5 w-full min-h-[52px] rounded-full px-6 py-3.5 text-base font-bold text-white shadow-sm active:scale-[0.99] transition-all flex items-center justify-center gap-2 ${
                  selectedFixtureIds.length === 0
                    ? 'bg-[#18181B]/30 cursor-not-allowed'
                    : kitRented
                    ? 'bg-[#16A34A] hover:bg-[#15803D]'
                    : 'bg-[#E85A9C] hover:bg-[#D14286]'
                }`}
              >
                {selectedFixtureIds.length === 0 ? (
                  <span>{t.selectFixturesPrompt}</span>
                ) : kitRented ? (
                  <>
                    <Check className="h-5 w-5 stroke-[2.75]" />
                    <span>{t.kitRentedBtn}</span>
                  </>
                ) : (
                  <span>{t.rentKitBtn}</span>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Full-Width Dark Toggle Card: Flash Clearance */}
          <div className="rounded-3xl bg-[#18181B] p-6 sm:p-7 text-white shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl shrink-0 transition-colors ${
                    flashSaleLive ? 'bg-[#16A34A] text-white' : 'bg-[#E85A9C] text-white'
                  }`}
                >
                  <Zap className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#E85A9C]">
                    {t.flashClearanceHeading}
                  </p>
                  <h2 className="mt-1 text-lg sm:text-xl font-extrabold tracking-tight flex items-center gap-2.5 flex-wrap">
                    {flashSaleLive && (
                      <span
                        className="inline-block h-3 w-3 rounded-full bg-[#16A34A] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{flashSaleLive ? t.flashLeftoverOn : t.flashLeftoverOff}</span>
                  </h2>
                  <p className="mt-1.5 text-sm text-white/70 max-w-2xl leading-relaxed">
                    {flashSaleLive ? t.flashSubOn : t.flashSubOff}
                  </p>
                </div>
              </div>

              {/* Tactile Interactive Toggle Switch */}
              <div className="flex items-center gap-4 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={flashSaleLive}
                  onClick={onToggleFlashSale}
                  className={`relative inline-flex h-11 w-20 items-center rounded-full p-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E85A9C] ${
                    flashSaleLive ? 'bg-[#16A34A]' : 'bg-white/20 hover:bg-white/30'
                  }`}
                  aria-label={t.flashClearanceHeading}
                >
                  <span
                    className={`inline-block h-9 w-9 rounded-full bg-white shadow-md transform transition-transform duration-200 ${
                      flashSaleLive ? 'translate-x-9' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {flashSaleLive && (
              <div className="mt-5 pt-4 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-[#16A34A]">
                  {lang === 'en'
                    ? '✓ POS inventory synced · 4 Mystery Drop boxes pushed to nearby shoppers'
                    : '✓ POS 재고 연동 완료 · 인근 쇼퍼에게 미스터리 드롭 4박스 발행됨'}
                </span>
                <button
                  type="button"
                  onClick={onPreviewMysteryDrop}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#18181B] hover:bg-[#F5EFF4] transition-colors whitespace-nowrap"
                >
                  <span>{t.previewInShopperBtn}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
