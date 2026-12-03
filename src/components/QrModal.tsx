import React, { useMemo } from 'react';
import { Check, MapPin, ShieldCheck, X } from 'lucide-react';
import { Language, QrPassPayload } from '../types';
import { UI_COPY } from '../data/repopData';

interface QrModalProps {
  payload: QrPassPayload | null;
  lang: Language;
  onClose: () => void;
}

/**
 * Generates a crisp, deterministic 21x21 QR-style matrix SVG from a pass code.
 */
function buildQrMatrix(seed: string): boolean[][] {
  const size = 21;
  const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const drawFinder = (startR: number, startC: number) => {
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[startR + r][startC + c] = isBorder || isCenter;
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inTopLeft = r < 8 && c < 8;
      const inTopRight = r < 8 && c >= size - 8;
      const inBottomLeft = r >= size - 8 && c < 8;
      if (inTopLeft || inTopRight || inBottomLeft) continue;
      if (r === 6 || c === 6) {
        grid[r][c] = (r + c) % 2 === 0;
        continue;
      }
      hash ^= (r * 31 + c * 17) & 0xff;
      hash = Math.imul(hash, 16777619);
      grid[r][c] = (Math.abs(hash) % 10) < 5;
    }
  }

  return grid;
}

export const QrModal: React.FC<QrModalProps> = ({ payload, lang, onClose }) => {
  const matrix = useMemo(() => (payload ? buildQrMatrix(payload.code) : []), [payload]);
  const t = UI_COPY[lang];

  if (!payload) return null;

  const isMystery = payload.type === 'mystery';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#18181B]/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#EAE2E8]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#16A34A]/12 px-3 py-1 text-xs font-semibold text-[#16A34A]">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{payload.badgeText}</span>
            </div>
            <h3 id="qr-modal-title" className="mt-2.5 text-xl font-bold tracking-tight text-[#18181B]">
              {payload.title}
            </h3>
            <p className="mt-0.5 text-sm text-[#18181B]/65">{payload.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.qrClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5EFF4] text-[#18181B] hover:bg-[#EAE2E8] transition-colors shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* QR Code Surface */}
        <div className="mt-5 rounded-2xl bg-[#F5EFF4] p-5 flex flex-col items-center">
          <div className="rounded-2xl bg-white p-4 shadow-sm border border-[#EAE2E8]">
            <svg
              viewBox="0 0 21 21"
              className="h-44 w-44 sm:h-48 sm:w-48"
              shapeRendering="crispEdges"
              aria-label={`QR Code ${payload.code}`}
            >
              <rect width="21" height="21" fill="#FFFFFF" />
              {matrix.map((row, r) =>
                row.map((filled, c) =>
                  filled ? (
                    <rect
                      key={`${r}-${c}`}
                      x={c}
                      y={r}
                      width={1}
                      height={1}
                      fill={isMystery && r >= 8 && r <= 12 && c >= 8 && c <= 12 ? '#E85A9C' : '#18181B'}
                    />
                  ) : null
                )
              )}
            </svg>
          </div>

          <div className="mt-3.5 flex items-center gap-2 font-mono text-sm font-bold tracking-wider text-[#18181B] tabular-nums">
            <span>{payload.code}</span>
          </div>
          <p className="mt-1 text-center text-xs text-[#18181B]/60">{t.qrPickupNotice}</p>
        </div>

        {/* Meta Rows */}
        <div className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between py-2 border-b border-[#F5EFF4]">
            <span className="text-[#18181B]/60">{lang === 'en' ? 'Time Window' : '방문 / 픽업 시간'}</span>
            <span className="font-semibold text-[#18181B] tabular-nums">{payload.timeLabel}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#F5EFF4]">
            <span className="text-[#18181B]/60 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#E85A9C]" />
              {lang === 'en' ? 'Location' : '위치'}
            </span>
            <span className="font-semibold text-[#18181B] text-right">{payload.location}</span>
          </div>
        </div>

        {/* Policy note (for Mystery Drop) */}
        {payload.policyNote && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-[#18181B] px-3.5 py-3 text-xs text-white/90 leading-relaxed">
            <ShieldCheck className="h-4 w-4 text-[#E85A9C] shrink-0 mt-0.5" />
            <span>{payload.policyNote}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[46px] rounded-2xl bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#15803D] active:scale-[0.99] transition-all"
        >
          {t.qrClose}
        </button>
      </div>
    </div>
  );
};
