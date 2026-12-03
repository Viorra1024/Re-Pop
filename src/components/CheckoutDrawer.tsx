import React, { useState } from 'react';
import {
  Check,
  CreditCard,
  Lock,
  MapPin,
  Receipt,
  ShieldCheck,
  X,
} from 'lucide-react';
import { formatKrw } from '../data/repopData';
import { CheckoutRequest, Language, PaymentMethodId } from '../types';

interface CheckoutDrawerProps {
  request: CheckoutRequest | null;
  lang: Language;
  onClose: () => void;
}

interface PaymentOption {
  id: PaymentMethodId;
  labelEn: string;
  labelKr: string;
  tagEn: string;
  tagKr: string;
  swatchBg: string;
  swatchText: string;
  monogram: string;
}

const PAYMENT_OPTIONS: PaymentOption[] = [
  {
    id: 'kakao',
    labelEn: 'Kakao Pay',
    labelKr: '카카오페이',
    tagEn: 'Instant KR',
    tagKr: '간편결제',
    swatchBg: '#FEE500',
    swatchText: '#18181B',
    monogram: 'K',
  },
  {
    id: 'naver',
    labelEn: 'Naver Pay',
    labelKr: '네이버페이',
    tagEn: 'Points +2%',
    tagKr: '적립 +2%',
    swatchBg: '#03C75A',
    swatchText: '#FFFFFF',
    monogram: 'N',
  },
  {
    id: 'toss',
    labelEn: 'Toss',
    labelKr: '토스페이',
    tagEn: '1-tap KR',
    tagKr: '원터치',
    swatchBg: '#0064FF',
    swatchText: '#FFFFFF',
    monogram: 'T',
  },
  {
    id: 'apple',
    labelEn: 'Apple Pay',
    labelKr: 'Apple Pay',
    tagEn: 'Face ID',
    tagKr: 'Face ID',
    swatchBg: '#18181B',
    swatchText: '#FFFFFF',
    monogram: '',
  },
  {
    id: 'alipay_wechat',
    labelEn: 'Alipay / WeChat Pay',
    labelKr: '알리페이 / 위챗페이',
    tagEn: 'Global FX',
    tagKr: '해외 간편결제',
    swatchBg: '#1677FF',
    swatchText: '#FFFFFF',
    monogram: '¥',
  },
];

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  request,
  lang,
  onClose,
}) => {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethodId>('kakao');
  const [vatRefundEnabled, setVatRefundEnabled] = useState<boolean>(true);

  if (!request) return null;

  const activePayment =
    PAYMENT_OPTIONS.find((p) => p.id === selectedPayment) ?? PAYMENT_OPTIONS[0];
  const discountKrw = vatRefundEnabled ? request.vatRefundKrw : 0;
  const finalTotalKrw = Math.max(0, request.subtotalKrw - discountKrw);

  const handleConfirm = () => {
    request.onComplete({
      paymentLabel: lang === 'en' ? activePayment.labelEn : activePayment.labelKr,
      vatRefundApplied: vatRefundEnabled,
      finalTotalKrw,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
      onClick={onClose}
    >
      {/* Slide-over Drawer Panel */}
      <div
        className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-[#EAE2E8] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#EAE2E8] px-6 py-5">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#E85A9C]">
              {request.type === 'mystery'
                ? lang === 'en'
                  ? 'Mystery Drop Checkout'
                  : '미스터리 드롭 결제'
                : lang === 'en'
                ? 'Pre-Order & Slot Checkout'
                : '사전예약 · 슬롯 체크아웃'}
            </p>
            <h2
              id="checkout-drawer-title"
              className="mt-1 text-xl font-extrabold tracking-tight text-[#18181B]"
            >
              {lang === 'en' ? 'Checkout & Tax Refund' : '결제 및 즉시 환급'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'en' ? 'Close checkout' : '결제창 닫기'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5EFF4] text-[#18181B] hover:bg-[#EAE2E8] transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Order Summary Card */}
          <div className="rounded-2xl bg-[#F5EFF4] p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#18181B]">
                  {request.itemTitle}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#18181B]/65">
                  {request.itemSubtitle}
                </p>
              </div>
              <span className="font-mono text-sm font-extrabold text-[#18181B] tabular-nums shrink-0">
                {formatKrw(request.subtotalKrw)}
              </span>
            </div>
            <div className="mt-3 pt-3 border-t border-[#EAE2E8] flex flex-wrap items-center justify-between gap-2 text-xs text-[#18181B]/65">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#E85A9C]" />
                {request.location}
              </span>
              <span className="font-semibold text-[#18181B] tabular-nums">
                {request.timeLabel}
              </span>
            </div>
          </div>

          {/* Instant VAT Refund Toggle Card */}
          <div
            className={`rounded-2xl border p-4 transition-colors ${
              vatRefundEnabled
                ? 'bg-[#16A34A]/8 border-[#16A34A]/35'
                : 'bg-white border-[#EAE2E8]'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl shrink-0 ${
                    vatRefundEnabled
                      ? 'bg-[#16A34A] text-white'
                      : 'bg-[#F5EFF4] text-[#18181B]/60'
                  }`}
                >
                  <Receipt className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#18181B]">
                    {lang === 'en'
                      ? 'Instant VAT Refund (Ephemeral Passport Token)'
                      : '외국인 즉시 환급 (일회성 여권 토큰)'}
                  </p>
                  <p className="mt-1 text-xs text-[#18181B]/65 leading-relaxed">
                    {lang === 'en'
                      ? 'Deducts eligible tourist VAT upfront at checkout. Zero passport storage under PIPA.'
                      : '결제 시 외국인 부가세 환급액을 즉시 차감합니다. PIPA 준수, 여권 정보 미저장.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={vatRefundEnabled}
                onClick={() => setVatRefundEnabled((prev) => !prev)}
                aria-label="Toggle Instant VAT Refund"
                className={`relative inline-flex h-7 w-12 items-center rounded-full p-0.5 transition-colors shrink-0 ${
                  vatRefundEnabled ? 'bg-[#16A34A]' : 'bg-[#EAE2E8]'
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                    vatRefundEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {vatRefundEnabled && (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 border border-[#16A34A]/20 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#16A34A]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                  <span className="font-mono tabular-nums">TOK-KR-8941</span>
                  <span className="text-[#18181B]/55 font-sans">
                    · {lang === 'en' ? 'Auto-purged after pay' : '결제 후 즉시 파기'}
                  </span>
                </span>
                <span className="font-mono font-extrabold text-[#16A34A] tabular-nums">
                  -{formatKrw(request.vatRefundKrw)}
                </span>
              </div>
            )}
          </div>

          {/* Payment Method Picker */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#18181B]/60 flex items-center gap-1.5">
                <CreditCard className="h-3.5 w-3.5 text-[#E85A9C]" />
                <span>{lang === 'en' ? 'Payment Method' : '결제 수단 선택'}</span>
              </h3>
              <span className="text-[11px] font-medium text-[#18181B]/50">
                {lang === 'en' ? 'Local & Global' : '국내 · 해외 간편결제'}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              {PAYMENT_OPTIONS.map((option) => {
                const isSelected = option.id === selectedPayment;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedPayment(option.id)}
                    aria-pressed={isSelected}
                    className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all min-h-[52px] ${
                      isSelected
                        ? 'border-[#E85A9C] bg-[#F5EFF4]/85 ring-1 ring-[#E85A9C]'
                        : 'border-[#EAE2E8] bg-white hover:border-[#18181B]/25'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-xs font-black shrink-0"
                        style={{
                          backgroundColor: option.swatchBg,
                          color: option.swatchText,
                        }}
                      >
                        {option.monogram}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#18181B] truncate">
                          {lang === 'en' ? option.labelEn : option.labelKr}
                        </p>
                        <p className="text-[11px] text-[#18181B]/55">
                          {lang === 'en' ? option.tagEn : option.tagKr}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#E85A9C] text-white'
                          : 'border border-[#EAE2E8] bg-white text-transparent'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upfront Total Pricing Breakdown */}
          <div className="rounded-2xl border border-[#EAE2E8] bg-white p-4 space-y-2.5 text-sm">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#18181B]/55">
              {lang === 'en' ? 'Upfront Total Pricing' : '사전 확정 결제 내역'}
            </p>
            <div className="flex items-center justify-between text-[#18181B]/75">
              <span>{lang === 'en' ? 'Item / Pre-order subtotal' : '상품 / 사전예약 금액'}</span>
              <span className="font-mono font-semibold tabular-nums">
                {formatKrw(request.subtotalKrw)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#18181B]/75">
              <span>{lang === 'en' ? 'RE:POP booking & POS fee' : 'RE:POP 예약 수수료'}</span>
              <span className="font-mono font-semibold text-[#16A34A] tabular-nums">₩0</span>
            </div>
            {vatRefundEnabled && (
              <div className="flex items-center justify-between text-[#16A34A]">
                <span>{lang === 'en' ? 'Instant Tourist VAT Refund' : '외국인 즉시 VAT 환급'}</span>
                <span className="font-mono font-bold tabular-nums">
                  -{formatKrw(request.vatRefundKrw)}
                </span>
              </div>
            )}
            <div className="pt-2.5 border-t border-[#F5EFF4] flex items-baseline justify-between">
              <span className="text-sm font-extrabold text-[#18181B]">
                {lang === 'en' ? 'Total due upfront' : '최종 결제 금액'}
              </span>
              <span className="font-mono text-xl font-extrabold text-[#18181B] tabular-nums">
                {formatKrw(finalTotalKrw)}
              </span>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Pay Action */}
        <div className="border-t border-[#EAE2E8] bg-white px-6 py-4">
          <button
            type="button"
            onClick={handleConfirm}
            className="w-full min-h-[52px] rounded-full bg-[#16A34A] px-6 py-3.5 text-sm sm:text-base font-extrabold text-white shadow-sm hover:bg-[#15803D] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            <Lock className="h-4 w-4 shrink-0" />
            <span className="tabular-nums">
              {lang === 'en'
                ? `Pay ${formatKrw(finalTotalKrw)} · ${activePayment.labelEn}`
                : `${activePayment.labelKr}로 ${formatKrw(finalTotalKrw)} 결제`}
            </span>
          </button>
          <p className="mt-2 text-center text-[11px] text-[#18181B]/55">
            {lang === 'en'
              ? 'No hidden surcharges · Instant QR pass issued upon confirmation.'
              : '숨겨진 추가 요금 없음 · 결제 즉시 입장/픽업 QR이 발급됩니다.'}
          </p>
        </div>
      </div>
    </div>
  );
};
