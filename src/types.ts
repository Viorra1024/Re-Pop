export type AppMode = 'shopper' | 'brand';
export type Language = 'en' | 'kr';

export type ShopperTab = 'map' | 'wishlist' | 'mystery';
export type BrandTab = 'footfall' | 'booking' | 'circular';

export interface BilingualText {
  en: string;
  kr: string;
}

export interface MapPopupPin {
  id: string;
  name: BilingualText;
  district: BilingualText;
  street: BilingualText;
  category: BilingualText;
  waitMinutes: number; // 0 = No wait
  waitTier: 'none' | 'moderate' | 'high';
  nextSlot: string;
  availableSlots: string[];
  x: number; // percentage on stylized grid
  y: number; // percentage on stylized grid
  highlights: BilingualText;
  crowdCount: number;
  closingTime: string;
  esgReuseCount: number;
}

export interface EndingSoonPopup {
  id: string;
  name: BilingualText;
  location: BilingualText;
  lastDayLabel: BilingualText;
  endsInBadge: BilingualText;
  initialSecondsRemaining: number;
  category: BilingualText;
  perks: BilingualText;
  accentTone: 'pink' | 'green' | 'ink' | 'lavender';
  featured?: boolean;
}

export interface ForecastDay {
  key: string;
  shortEn: string;
  shortKr: string;
  fullEn: string;
  fullKr: string;
  index: number; // 0-100 bar height
  visitorsEstimate: string;
  peakWindow: string;
  level: 'LOW' | 'MOD' | 'HIGH';
  subwayExits: string;
  socialMentions: string;
  conversionLift: string;
  dynamicRentKrw: number;
}

export interface HeatmapZone {
  id: string;
  name: BilingualText;
  peakLabel: BilingualText;
  level: 'HIGH' | 'MED';
  cx: number;
  cy: number;
  bestSpace: BilingualText;
  conversionLift: string;
  dynamicRentKrw: number;
  floorRentKrw: number;
  capRentKrw: number;
  subwayExits: string;
  socialVelocity: string;
  avgDwell: string;
}

export interface OpsChecklistItem {
  id: string;
  label: BilingualText;
  detail: BilingualText;
  statusTag: BilingualText;
  defaultChecked: boolean;
}

export interface CircularFixture {
  id: string;
  name: BilingualText;
  spec: BilingualText;
  badge: BilingualText;
  wasteSavedKg: number;
  costSavedPct: number;
  rentalPriceKrw: number;
  newBuildPriceKrw: number;
  previousPopups: number;
  iconType: 'wall' | 'shelf' | 'stools' | 'counter';
}

export interface QrPassPayload {
  type: 'slot' | 'mystery';
  code: string;
  title: string;
  subtitle: string;
  timeLabel: string;
  location: string;
  badgeText: string;
  policyNote?: string;
}

export type PaymentMethodId = 'kakao' | 'naver' | 'toss' | 'apple' | 'alipay_wechat';

export interface CheckoutRequest {
  type: 'preorder' | 'mystery';
  itemTitle: string;
  itemSubtitle: string;
  location: string;
  timeLabel: string;
  subtotalKrw: number;
  vatRefundKrw: number;
  onComplete: (details: {
    paymentLabel: string;
    vatRefundApplied: boolean;
    finalTotalKrw: number;
  }) => void;
}

export type SupportLanguage = 'en' | 'kr' | 'jp' | 'cn';

