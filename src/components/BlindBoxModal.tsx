import { useEffect, useRef, useState, type CSSProperties, type SyntheticEvent } from 'react';
import { Download, Gift, Lock, RefreshCw, Sparkles, X } from 'lucide-react';
import {
  BLIND_BOX_GIFTS,
  getGiftById,
  pickBlindBoxGift,
  type BlindBoxGift,
  type BlindBoxGiftId,
} from '../data/blindBox.js';
import { generateGiftCardPng } from '../utils/giftCardCanvas.js';

interface BlindBoxModalProps {
  open: boolean;
  collectedIds: ReadonlyArray<BlindBoxGiftId>;
  onClose: () => void;
  onCollectGift: (giftId: BlindBoxGiftId) => void;
  onBoxTap: (step: number) => void;
  onBoxReveal: () => void;
}

const CONFETTI_PIPS = [
  { color: '#4285F4', tx: '-74px', ty: '-72px' },
  { color: '#EA4335', tx: '68px', ty: '-66px' },
  { color: '#FBBC04', tx: '-42px', ty: '-94px' },
  { color: '#34A853', tx: '40px', ty: '-90px' },
  { color: '#4285F4', tx: '88px', ty: '-30px' },
  { color: '#EA4335', tx: '-88px', ty: '-28px' },
  { color: '#FBBC04', tx: '-14px', ty: '-104px' },
  { color: '#34A853', tx: '18px', ty: '-102px' },
];

function stopPropagation(e: SyntheticEvent) {
  e.stopPropagation();
}

function GiftIconSvg({ icon, accent, secondary }: Pick<BlindBoxGift, 'icon' | 'accent' | 'secondary'>) {
  switch (icon) {
    case 'branch':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M10 24V8" stroke={accent} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M10 19c7 0 12-4 12-10" stroke={secondary} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="10" cy="24" r="3" fill="#fff" stroke={accent} strokeWidth="2" />
          <circle cx="10" cy="8" r="3" fill="#fff" stroke={accent} strokeWidth="2" />
          <circle cx="22" cy="9" r="3" fill="#fff" stroke={secondary} strokeWidth="2" />
        </svg>
      );
    case 'bug':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <ellipse cx="16" cy="18" rx="6.5" ry="7.8" fill={accent} />
          <path d="M12.5 11a3.5 3.5 0 0 1 7 0" fill="#143D29" />
          <path d="M16 11v14" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M9.5 14L6 12M9 18H5M9.5 22L6 24M22.5 14L26 12M23 18h4M22.5 22L26 24" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          <circle cx="24" cy="7" r="2.2" fill={secondary} />
        </svg>
      );
    case 'bell':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 6c-4.8 0-7.5 3.8-7.5 8.8V20L6 23h20l-2.5-3v-5.2C23.5 9.8 20.8 6 16 6z" fill={accent} />
          <circle cx="16" cy="25" r="2.3" fill="#B4760A" />
          <circle cx="16" cy="16" r="4" fill={secondary} />
          <path d="M14.3 16l1.2 1.2 2.4-2.5" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'candy':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M6 12l5 4-5 4V12zM26 12l-5 4 5 4V12z" fill={secondary} />
          <rect x="9.5" y="11" width="13" height="10" rx="5" fill={accent} />
          <path d="M14 11.5l1.8 9M18 11.5l1.8 9" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'sock':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M12 9h9.5v9.8c0 4.2-2.6 6.8-6.8 6.8h-4a3.4 3.4 0 0 1 0-6.8H12V9z" fill={accent} />
          <rect x="10.5" y="6.5" width="12.5" height="4.4" rx="2" fill="#fff" stroke="#d1e4d8" />
          <circle cx="16.5" cy="18" r="2" fill={secondary} />
        </svg>
      );
    case 'cocoa':
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M12 9c-1-2 1-3 0-4M16 9c-1-2 1-3 0-4M20 9c-1-2 1-3 0-4" stroke={secondary} strokeWidth="1.6" strokeLinecap="round" />
          <rect x="8.5" y="12" width="13.5" height="12.5" rx="3" fill={accent} />
          <path d="M22 15a3 3 0 0 1 0 6" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="11" y="13.5" width="3" height="2" rx="0.8" fill="#fff" />
          <rect x="15.5" y="13" width="3" height="2" rx="0.8" fill="#fff" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 4l3.6 7.3 8 1-5.8 5.5 1.4 7.9L16 22l-7.2 3.7 1.4-7.9-5.8-5.5 8-1L16 4z" fill={accent} />
          <circle cx="16" cy="16" r="2.6" fill={secondary} />
        </svg>
      );
  }
}

export function BlindBoxModal({
  open,
  collectedIds,
  onClose,
  onCollectGift,
  onBoxTap,
  onBoxReveal,
}: BlindBoxModalProps) {
  const [view, setView] = useState<'unbox' | 'collection'>('unbox');
  const [taps, setTaps] = useState(0);
  const [shakeTick, setShakeTick] = useState(0);
  const [isUnwrapping, setIsUnwrapping] = useState(false);
  const [revealedGift, setRevealedGift] = useState<BlindBoxGift | null>(null);
  const [revealedWasNew, setRevealedWasNew] = useState(false);
  const [cardDataUrl, setCardDataUrl] = useState<string>('');
  const revealTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current !== null) {
        window.clearTimeout(revealTimerRef.current);
      }
    };
  }, []);

  // Reset opening state gently each time the modal closes
  useEffect(() => {
    if (!open && revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
      setIsUnwrapping(false);
    }
  }, [open]);

  if (!open) return null;

  const openCardForGift = (gift: BlindBoxGift, isNew: boolean) => {
    setRevealedGift(gift);
    setRevealedWasNew(isNew);
    const { dataUrl } = generateGiftCardPng(gift);
    setCardDataUrl(dataUrl);
    setView('unbox');
  };

  const handleTapBox = () => {
    if (isUnwrapping || revealedGift) return;
    const nextTap = Math.min(3, taps + 1);
    setTaps(nextTap);
    setShakeTick((n) => n + 1);
    onBoxTap(nextTap);

    if (nextTap >= 3) {
      const picked = pickBlindBoxGift(collectedIds);
      const isNew = !collectedIds.includes(picked.id);
      setIsUnwrapping(true);
      onCollectGift(picked.id);

      revealTimerRef.current = window.setTimeout(() => {
        revealTimerRef.current = null;
        setIsUnwrapping(false);
        openCardForGift(picked, isNew);
        onBoxReveal();
      }, 360);
    }
  };

  const handleOpenAnother = () => {
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setIsUnwrapping(false);
    setRevealedGift(null);
    setCardDataUrl('');
    setTaps(0);
    setView('unbox');
  };

  const handleDownloadCard = (gift: BlindBoxGift | null) => {
    if (!gift) return;
    const url = gift.id === revealedGift?.id && cardDataUrl
      ? cardDataUrl
      : generateGiftCardPng(gift).dataUrl;
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = `gesture-tree-gift-${gift.id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const collectedSet = new Set(collectedIds);
  const allCollected = collectedIds.length >= BLIND_BOX_GIFTS.length;
  const shakeClass =
    taps === 1
      ? 'gt-box-shake-1'
      : taps === 2
      ? 'gt-box-shake-2'
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="聖誕驚喜盲盒"
      onPointerDown={stopPropagation}
      onTouchStart={stopPropagation}
      onWheel={stopPropagation}
      onClick={onClose}
    >
      <div
        className="gt-panel flex max-h-[90vh] w-full max-w-md flex-col rounded-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <h2 className="gt-ink flex items-center gap-2 text-lg font-extrabold tracking-tight">
              <Gift className="h-5 w-5 text-[#ea4335] shrink-0" aria-hidden="true" />
              <span>聖誕驚喜盲盒</span>
            </h2>
            <p className="gt-ink-muted mt-0.5 text-xs">
              {allCollected
                ? '恭喜集滿全部 7 款限定祝福！'
                : `已收集 ${collectedIds.length} / ${BLIND_BOX_GIFTS.length} · 集滿前不重複`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉盲盒"
            className="gt-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="gt-soft-card mb-4 grid grid-cols-2 gap-1 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setView('unbox')}
            aria-pressed={view === 'unbox'}
            className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
              view === 'unbox' ? 'gt-btn-active-primary' : 'gt-btn'
            }`}
          >
            {revealedGift ? '禮物揭曉' : '拆驚喜盲盒'}
          </button>
          <button
            type="button"
            onClick={() => setView('collection')}
            aria-pressed={view === 'collection'}
            className={`min-h-[34px] rounded-lg px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
              view === 'collection' ? 'gt-btn-active-primary' : 'gt-btn'
            }`}
          >
            我的收藏（{collectedIds.length}/{BLIND_BOX_GIFTS.length}）
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto pr-0.5">
          {view === 'unbox' && !revealedGift && (
            <div className="flex flex-col items-center py-2 text-center">
              <div className="relative flex h-48 w-full items-center justify-center">
                {/* Confetti burst when popping lid */}
                {isUnwrapping && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
                    {CONFETTI_PIPS.map((pip, idx) => (
                      <span
                        key={idx}
                        className="gt-confetti-pip absolute h-2.5 w-2.5 rounded-sm"
                        style={
                          {
                            backgroundColor: pip.color,
                            '--tx': pip.tx,
                            '--ty': pip.ty,
                          } as CSSProperties
                        }
                      />
                    ))}
                  </div>
                )}

                <button
                  key={shakeTick}
                  type="button"
                  onClick={handleTapBox}
                  aria-label="點擊禮物盒拆開驚喜"
                  className={`relative flex flex-col items-center justify-center rounded-2xl p-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${shakeClass}`}
                >
                  <svg width="142" height="142" viewBox="0 0 140 140" fill="none" aria-hidden="true">
                    {/* Lid + bow */}
                    <g className={isUnwrapping ? 'gt-lid-pop' : ''}>
                      <path
                        d="M70 36c-10-16-30-16-24-2 3 7 14 7 24 2zm0 0c10-16 30-16 24-2-3 7-14 7-24 2z"
                        fill="#FBBC04"
                      />
                      <rect x="20" y="36" width="100" height="24" rx="8" fill="#EA4335" />
                      <rect x="61" y="36" width="18" height="24" fill="#FBBC04" />
                    </g>
                    {/* Box base */}
                    <rect x="26" y="60" width="88" height="62" rx="10" fill="#4285F4" />
                    <rect x="61" y="60" width="18" height="62" fill="#FBBC04" />
                    {/* GDG green & red corner dots */}
                    <circle cx="42" cy="78" r="4.5" fill="#34A853" />
                    <circle cx="98" cy="102" r="4.5" fill="#EA4335" />
                    <circle cx="98" cy="78" r="3.5" fill="#FFFFFF" opacity="0.85" />
                    <circle cx="42" cy="102" r="3.5" fill="#FFFFFF" opacity="0.85" />
                  </svg>
                </button>
              </div>

              {/* 3-step indicator */}
              <div className="mb-3 flex items-center gap-2" aria-label={`拆禮進度 ${taps} / 3`}>
                {[1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-2.5 w-8 rounded-full transition-colors ${
                      taps >= step ? 'bg-[#34a853]' : 'bg-black/15'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={handleTapBox}
                disabled={isUnwrapping}
                className="gt-btn-active-primary inline-flex min-h-[42px] min-w-[188px] items-center justify-center gap-2 rounded-xl px-5 py-2 text-sm font-bold transition-opacity hover:opacity-92 disabled:opacity-65 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {isUnwrapping
                    ? '揭曉中…'
                    : taps === 0
                    ? '點三下拆開禮物'
                    : `再點 ${3 - taps} 下拆開！`}
                </span>
              </button>
            </div>
          )}

          {view === 'unbox' && revealedGift && (
            <div className="gt-card-reveal space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#34a853]">
                  {revealedWasNew ? '已收進我的收藏！' : '再次抽到已收藏款式'}
                </span>
                <span className="gt-ink-muted font-mono-code">
                  #{revealedGift.number} / 07
                </span>
              </div>

              {cardDataUrl ? (
                <div className="gt-soft-card flex items-center justify-center rounded-xl p-2">
                  <img
                    src={cardDataUrl}
                    alt={`${revealedGift.title} 禮物卡`}
                    className="max-h-[46vh] w-auto rounded-lg object-contain shadow-sm"
                  />
                </div>
              ) : (
                <div className="gt-soft-card rounded-xl p-4 text-center">
                  <div className="gt-ink text-base font-bold">{revealedGift.title}</div>
                  <p className="gt-ink-secondary mt-1 text-xs">{revealedGift.blessing}</p>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadCard(revealedGift)}
                  className="gt-btn-active-primary inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>下載禮物卡</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenAnother}
                  className="gt-btn gt-soft-card inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>再開一份</span>
                </button>
                <button
                  type="button"
                  onClick={() => setView('collection')}
                  className="gt-btn gt-soft-card inline-flex min-h-[40px] items-center justify-center rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
                >
                  我的收藏
                </button>
              </div>
            </div>
          )}

          {view === 'collection' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {BLIND_BOX_GIFTS.map((gift) => {
                  const owned = collectedSet.has(gift.id);
                  return (
                    <button
                      key={gift.id}
                      type="button"
                      disabled={!owned}
                      onClick={() => {
                        const found = getGiftById(gift.id);
                        if (found) openCardForGift(found, false);
                      }}
                      className={`gt-soft-card flex items-start gap-2.5 rounded-xl p-2.5 text-left transition-colors ${
                        owned
                          ? 'gt-btn cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]'
                          : 'opacity-65 cursor-default'
                      }`}
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          backgroundColor: owned ? gift.accentSoft : 'rgba(15,37,68,0.08)',
                        }}
                      >
                        {owned ? (
                          <GiftIconSvg
                            icon={gift.icon}
                            accent={gift.accent}
                            secondary={gift.secondary}
                          />
                        ) : (
                          <Lock className="gt-ink-muted h-4 w-4" aria-hidden="true" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="gt-ink-muted font-mono-code text-[10px]">
                            #{gift.number}
                          </span>
                          {owned && (
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: gift.accent }}
                              aria-hidden="true"
                            />
                          )}
                        </div>
                        <div className="gt-ink truncate text-xs font-bold">
                          {owned ? gift.title : '尚未解鎖禮物'}
                        </div>
                        <p className="gt-ink-secondary mt-0.5 line-clamp-2 text-[11px] leading-snug">
                          {owned ? gift.blessing : '再拆一份盲盒就能遇見它'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={handleOpenAnother}
                  className="gt-btn-active-primary inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
                >
                  <Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{revealedGift ? '再開一份' : '去拆盲盒'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
