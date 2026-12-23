import { useEffect, useRef, useState, type SyntheticEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Gift,
  HelpCircle,
  Image as ImageIcon,
  Lightbulb,
  PanelLeftOpen,
  PanelRightOpen,
  Plus,
  RotateCcw,
  Send,
  Snowflake,
  Sparkles,
  Trash2,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  createGestureTreeScene,
  type GestureTreeSceneController,
  type TreeFormationMode,
  type TreeThemeId,
} from './scene/treeScene.js';
import {
  createTreeActions,
  type TreeActionsController,
} from './scene/treeActions.js';
import {
  MAX_ORNAMENTS,
  ORNAMENT_CATALOG,
  PHOTO_ORNAMENTS,
  type OrnamentTypeId,
} from './scene/ornaments.js';
import { generateChristmasCardPng } from './scene/christmasCard.js';
import {
  clampWishText,
  countWishChars,
  loadSavedWish,
  MAX_WISH_LENGTH,
  saveWish,
} from './utils/wishText.js';
import { HandPreviewPanel } from './components/HandPreviewPanel.tsx';
import { BlindBoxModal } from './components/BlindBoxModal.tsx';
import {
  addCollectedGiftId,
  BLIND_BOX_GIFTS,
  loadCollectedGiftIds,
  type BlindBoxGiftId,
} from './data/blindBox.js';
import { createSoundFx, type SoundFxController } from './utils/soundFx.js';
import type { NormalizedPoint2D } from './vision/gestureEngine.js';

const GARLAND_BULBS = [
  { x: 5, y: 14, varName: '--bulb-a', cls: 'gt-bulb' },
  { x: 12, y: 20, varName: '--bulb-b', cls: 'gt-bulb gt-bulb-b' },
  { x: 19, y: 23, varName: '--bulb-c', cls: 'gt-bulb gt-bulb-c' },
  { x: 26, y: 20, varName: '--bulb-d', cls: 'gt-bulb gt-bulb-d' },
  { x: 33, y: 14, varName: '--bulb-a', cls: 'gt-bulb' },
  { x: 40, y: 19, varName: '--bulb-b', cls: 'gt-bulb gt-bulb-b' },
  { x: 47, y: 22, varName: '--bulb-c', cls: 'gt-bulb gt-bulb-c' },
  { x: 53, y: 22, varName: '--bulb-d', cls: 'gt-bulb gt-bulb-d' },
  { x: 60, y: 19, varName: '--bulb-a', cls: 'gt-bulb' },
  { x: 67, y: 14, varName: '--bulb-b', cls: 'gt-bulb gt-bulb-b' },
  { x: 74, y: 20, varName: '--bulb-c', cls: 'gt-bulb gt-bulb-c' },
  { x: 81, y: 23, varName: '--bulb-d', cls: 'gt-bulb gt-bulb-d' },
  { x: 88, y: 20, varName: '--bulb-a', cls: 'gt-bulb' },
  { x: 95, y: 14, varName: '--bulb-b', cls: 'gt-bulb gt-bulb-b' },
];

const THEME_OPTIONS: ReadonlyArray<{
  id: TreeThemeId;
  label: string;
  swatch: string;
}> = [
  { id: 'classic', label: '經典聖誕', swatch: '#34A853' },
  { id: 'champagne', label: '香檳星光', swatch: '#D9A74A' },
  { id: 'aurora', label: '極光雪夜', swatch: '#38BDF8' },
];

const THEME_LABELS: Record<TreeThemeId, string> = {
  classic: '經典聖誕',
  champagne: '香檳星光',
  aurora: '極光雪夜',
  pink: '粉紅愛心',
};

function stopCanvasPropagation(e: SyntheticEvent) {
  e.stopPropagation();
}

function GdgBracketMark() {
  return (
    <svg
      width="34"
      height="24"
      viewBox="0 0 34 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M12.5 4.5L4.5 12L12.5 19.5"
        stroke="#4285F4"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 19.5L4.5 12"
        stroke="#EA4335"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M21.5 4.5L29.5 12L21.5 19.5"
        stroke="#34A853"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.5 4.5L29.5 12"
        stroke="#FBBC04"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OrnamentGlyph({ type }: { type: OrnamentTypeId }) {
  switch (type) {
    case 'star':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M16 4l3.4 7.1 7.8 1-5.7 5.4 1.4 7.7L16 21.5 9.1 25.2l1.4-7.7L4.8 12.1l7.8-1L16 4z"
            fill="#FBBC04"
            stroke="#C28200"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'bell':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M16 7c-4.5 0-7 3.6-7 8.4V20l-2 2.4h18L23 20v-4.6C23 10.6 20.5 7 16 7z"
            fill="#F5B731"
            stroke="#B4760A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="24.5" r="2.2" fill="#B4760A" />
          <path
            d="M12.5 7.5c-1.5-2.5 1.8-3.8 3.5-1.2 1.7-2.6 5-1.3 3.5 1.2"
            stroke="#EA4335"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cane':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M12 26V12a5 5 0 0 1 10 0"
            stroke="#FFFFFF"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M12 26V12a5 5 0 0 1 10 0"
            stroke="#EA4335"
            strokeWidth="4.6"
            strokeLinecap="round"
            strokeDasharray="3.8 3.8"
          />
          <circle cx="12" cy="18" r="1.4" fill="#34A853" />
        </svg>
      );
    case 'gingerbread':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="9" r="4.5" fill="#B46E3C" />
          <path
            d="M11 14h10l3 3.5-2 2-2.2-1.8V26h-3l-.8-4.5-.8 4.5h-3v-8.3L10 19.5l-2-2L11 14z"
            fill="#B46E3C"
            stroke="#8B4F25"
            strokeWidth="1"
            strokeLinejoin="round"
          />
          <circle cx="14.5" cy="8.5" r="0.9" fill="#FFFFFF" />
          <circle cx="17.5" cy="8.5" r="0.9" fill="#FFFFFF" />
          <circle cx="16" cy="16.5" r="1.2" fill="#EA4335" />
          <circle cx="16" cy="20" r="1.2" fill="#FFFFFF" />
        </svg>
      );
    case 'stocking':
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path
            d="M12 8h10v10.5c0 4-2.8 6.5-7 6.5h-4.5a3.5 3.5 0 0 1 0-7h1.5V8z"
            fill="#34A853"
            stroke="#1D6D34"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="10.5" y="6" width="13" height="4.5" rx="2" fill="#FFFFFF" stroke="#D1E4D8" strokeWidth="1" />
        </svg>
      );
    case 'photo':
    case 'photo-bunny':
    case 'photo-bear-bunny': {
      const p = PHOTO_ORNAMENTS.find((item) => item.id === type) ?? PHOTO_ORNAMENTS[0];
      return (
        <img
          src={p.url}
          alt={p.label}
          className="h-6 w-6 rounded-full border-[1.5px] object-cover"
          style={{
            objectPosition: `${p.crop.cxRatio * 100}% ${p.crop.cyRatio * 100}%`,
            borderColor: p.rimColor,
          }}
        />
      );
    }
    case 'bauble':
    default:
      return (
        <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect x="13.5" y="6" width="5" height="3.2" rx="1" fill="#F5B731" />
          <circle cx="16" cy="18" r="8.2" fill="#EA4335" />
          <path
            d="M12.2 14.5a5 5 0 0 1 4-2.6"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function LightGarland({ active }: { active: boolean }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-0 z-10 h-9 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 32"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <path
          d="M0 10 Q16 26 33 13 Q50 28 67 13 Q84 26 100 10"
          fill="none"
          stroke="var(--garland-wire)"
          strokeWidth="0.35"
        />
        {GARLAND_BULBS.map((bulb) => (
          <g key={`${bulb.x}-${bulb.varName}`} transform={`translate(${bulb.x}, ${bulb.y})`}>
            <circle
              r="2.0"
              style={{ fill: `var(${bulb.varName})` }}
              opacity={active ? 0.24 : 0.04}
            />
            <circle
              r="0.74"
              style={{
                fill: `var(${bulb.varName})`,
                transformOrigin: 'center',
                opacity: active ? 0.96 : 0.3,
              }}
              className={active ? bulb.cls : ''}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

function SubtleCornerMotifs() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg
        width="34"
        height="34"
        viewBox="0 0 36 36"
        className="gt-snow-drift fixed left-[22%] top-[16%] hidden opacity-40 md:block"
      >
        <g style={{ stroke: 'var(--snowflake-stroke)' }} strokeWidth="1.5" strokeLinecap="round">
          <line x1="18" y1="4" x2="18" y2="32" />
          <line x1="4" y1="18" x2="32" y2="18" />
          <line x1="8" y1="8" x2="28" y2="28" />
          <line x1="28" y1="8" x2="8" y2="28" />
        </g>
      </svg>
      <svg
        width="26"
        height="26"
        viewBox="0 0 36 36"
        className="gt-snow-drift-alt fixed right-[22%] top-[22%] hidden opacity-35 md:block"
      >
        <g style={{ stroke: 'var(--snowflake-stroke)' }} strokeWidth="1.6" strokeLinecap="round">
          <line x1="18" y1="5" x2="18" y2="31" />
          <line x1="5" y1="18" x2="31" y2="18" />
          <line x1="9" y1="9" x2="27" y2="27" />
          <line x1="27" y1="9" x2="9" y2="27" />
        </g>
      </svg>
      <span
        className="font-mono-code fixed bottom-[20%] left-[20%] hidden text-2xl font-semibold lg:block"
        style={{ color: 'var(--bracket-tint)' }}
      >
        {'{'}
      </span>
      <span
        className="font-mono-code fixed bottom-[20%] right-[20%] hidden text-2xl font-semibold lg:block"
        style={{ color: 'var(--bracket-tint)' }}
      >
        {'}'}
      </span>
    </div>
  );
}

interface OrnamentTrayProps {
  selected: OrnamentTypeId;
  count: number;
  isFull: boolean;
  limitNotice: boolean;
  formation: TreeFormationMode;
  onSelect: (id: OrnamentTypeId) => void;
  onAutoHang: () => void;
  onClear: () => void;
}

function OrnamentTrayContent({
  selected,
  count,
  isFull,
  limitNotice,
  formation,
  onSelect,
  onAutoHang,
  onClear,
}: OrnamentTrayProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="gt-ink-muted">已掛上數量</span>
        <span className="gt-ink font-mono-code font-semibold tabular-nums">
          {count} / {MAX_ORNAMENTS}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="選擇經典裝飾">
        {ORNAMENT_CATALOG.filter((item) => !item.id.startsWith('photo')).map((item) => {
          const active = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-pressed={active}
              className={`gt-soft-card flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
                active ? 'gt-btn-active-primary border-transparent' : 'gt-btn'
              }`}
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/85">
                <OrnamentGlyph type={item.id} />
              </div>
              <span className="text-[11px] font-semibold whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="space-y-1.5 pt-0.5">
        <div className="gt-ink-muted text-[10px] font-semibold">我的照片掛飾（亦隨機飄雪）</div>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="選擇專屬照片掛飾">
          {ORNAMENT_CATALOG.filter((item) => item.id.startsWith('photo')).map((item) => {
            const active = selected === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                aria-pressed={active}
                className={`gt-soft-card flex flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
                  active ? 'gt-btn-active-primary border-transparent' : 'gt-btn'
                }`}
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/90">
                  <OrnamentGlyph type={item.id} />
                </div>
                <span className="text-[10px] font-semibold whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onAutoHang}
          disabled={isFull}
          className="gt-btn-active-primary inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-92 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
        >
          <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>自動掛上</span>
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={count === 0}
          aria-label="清除裝飾"
          className="gt-btn gt-soft-card inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
        >
          <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>清除</span>
        </button>
      </div>

      <p className="gt-divider gt-ink-muted border-t pt-2.5 text-[11px] leading-relaxed">
        {limitNotice || isFull
          ? `已達上限 ${MAX_ORNAMENTS} 個，可先清除後再重新裝飾。`
          : formation === 'galaxy'
          ? '目前為星河模式，點「自動掛上」會回到樹形並掛上裝飾。'
          : '點選裝飾後，直接點按 3D 聖誕樹即可掛上。'}
      </p>
    </div>
  );
}

interface WishAndCardProps {
  draftWish: string;
  savedWish: string;
  charCount: number;
  wishNotice: string | null;
  isGeneratingCard: boolean;
  onDraftChange: (value: string) => void;
  onSaveWish: () => void;
  onClearWish: () => void;
  onOpenCard: () => void;
}

function WishAndCardContent({
  draftWish,
  savedWish,
  charCount,
  wishNotice,
  isGeneratingCard,
  onDraftChange,
  onSaveWish,
  onClearWish,
  onOpenCard,
}: WishAndCardProps) {
  return (
    <div className="space-y-3">
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="wish-input" className="gt-ink text-xs font-bold">
            寄一個願望
          </label>
          <span
            className={`font-mono-code text-[11px] tabular-nums ${
              charCount >= MAX_WISH_LENGTH ? 'text-[#ea4335] font-semibold' : 'gt-ink-muted'
            }`}
          >
            {charCount} / {MAX_WISH_LENGTH}
          </span>
        </div>
        <textarea
          id="wish-input"
          rows={3}
          value={draftWish}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder="寫下你的聖誕祝福與願望，支援繁體中文與 emoji ✨"
          className="gt-soft-card gt-ink w-full resize-none rounded-xl px-3 py-2 text-xs leading-relaxed placeholder:opacity-55 focus:outline-2 focus:outline-[#4285f4]"
        />
        <div className="mt-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onSaveWish}
            className="gt-btn-active-primary inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-92 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
          >
            <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>儲存願望</span>
          </button>
          {savedWish && (
            <button
              type="button"
              onClick={onClearWish}
              aria-label="清除願望"
              className="gt-btn gt-soft-card inline-flex min-h-[36px] items-center justify-center rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        {wishNotice && (
          <p className="mt-1.5 text-[11px] font-medium text-[#34a853]" aria-live="polite">
            {wishNotice}
          </p>
        )}
      </div>

      {savedWish && (
        <div className="gt-soft-card rounded-xl px-3 py-2">
          <div className="gt-ink-muted text-[10px]">已保存的願望</div>
          <p className="gt-ink mt-0.5 break-words whitespace-pre-wrap text-xs leading-relaxed">
            {savedWish}
          </p>
        </div>
      )}

      <div className="gt-divider border-t pt-3">
        <button
          type="button"
          onClick={onOpenCard}
          disabled={isGeneratingCard}
          className="gt-btn gt-soft-card gt-ink flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] disabled:opacity-55"
        >
          <ImageIcon className="h-4 w-4 text-[#4285f4] shrink-0" aria-hidden="true" />
          <span>{isGeneratingCard ? '正在產生卡片…' : '保存聖誕卡'}</span>
        </button>
        <p className="gt-ink-muted mt-1.5 text-center text-[11px]">
          匯出 1200 × 1500 直式 PNG（不含工具列）
        </p>
      </div>
    </div>
  );
}

interface GesturePreviewProps {
  onRotateGesture: (deltaRadians: number, isActive: boolean, damping: number) => void;
  onPinchPreview: (point: NormalizedPoint2D | null) => void;
  onPinchDrop: (point: NormalizedPoint2D) => void;
  onSnowWind: (active: boolean, windForce: number, snowBoost: number) => void;
  onToggleLights: () => void;
  onHeartGesture: () => void;
  onOpenPalmGesture: () => void;
  isPinkTheme: boolean;
}

function GesturePreviewContent({
  onRotateGesture,
  onPinchPreview,
  onPinchDrop,
  onSnowWind,
  onToggleLights,
  onHeartGesture,
  onOpenPalmGesture,
  isPinkTheme,
}: GesturePreviewProps) {
  return (
    <HandPreviewPanel
      onRotateGesture={onRotateGesture}
      onPinchPreview={onPinchPreview}
      onPinchDrop={onPinchDrop}
      onSnowWind={onSnowWind}
      onToggleLights={onToggleLights}
      onHeartGesture={onHeartGesture}
      onOpenPalmGesture={onOpenPalmGesture}
      isPinkTheme={isPinkTheme}
    />
  );
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<GestureTreeSceneController | null>(null);
  const actionsRef = useRef<TreeActionsController | null>(null);
  const snowRef = useRef(true);
  const lightsRef = useRef(true);
  const themeRef = useRef<TreeThemeId>('classic');
  const prevThemeBeforePinkRef = useRef<TreeThemeId>('classic');
  const selectedOrnamentRef = useRef<OrnamentTypeId>('bauble');
  const prevOrnamentCountRef = useRef(0);
  const soundRef = useRef<SoundFxController | null>(null);

  const [snowEnabled, setSnowEnabled] = useState(true);
  const [lightsGlowing, setLightsGlowing] = useState(true);
  const [formation, setFormation] = useState<TreeFormationMode>('tree');
  const [theme, setTheme] = useState<TreeThemeId>('classic');

  const [selectedOrnament, setSelectedOrnament] = useState<OrnamentTypeId>('bauble');
  const [ornamentCount, setOrnamentCount] = useState(0);
  const [ornamentLimitNotice, setOrnamentLimitNotice] = useState(false);

  const [draftWish, setDraftWish] = useState(() => loadSavedWish());
  const [savedWish, setSavedWish] = useState(() => loadSavedWish());
  const [wishNotice, setWishNotice] = useState<string | null>(null);

  const [cardPreviewUrl, setCardPreviewUrl] = useState<string | null>(null);
  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);

  const [blindBoxOpen, setBlindBoxOpen] = useState(false);
  const [collectedGiftIds, setCollectedGiftIds] = useState<BlindBoxGiftId[]>(() =>
    loadCollectedGiftIds()
  );
  const [soundEnabled, setSoundEnabled] = useState(false);

  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [rightTab, setRightTab] = useState<'wish' | 'gesture'>('gesture');
  const [mobileSheet, setMobileSheet] = useState<'none' | 'ornaments' | 'wish' | 'gesture'>('none');
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);

  snowRef.current = snowEnabled;
  lightsRef.current = lightsGlowing;
  themeRef.current = theme;
  selectedOrnamentRef.current = selectedOrnament;

  useEffect(() => {
    const sfx = createSoundFx();
    soundRef.current = sfx;
    return () => {
      sfx.dispose();
      soundRef.current = null;
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    try {
      const controller = createGestureTreeScene(container, {
        onContextLost: (reason) => setWebglError(reason),
        onContextRestored: () => setWebglError(null),
        onOrnamentCountChange: (count) => {
          if (count > prevOrnamentCountRef.current) {
            soundRef.current?.playOrnament();
          }
          prevOrnamentCountRef.current = count;
          setOrnamentCount(count);
          if (count < MAX_ORNAMENTS) {
            setOrnamentLimitNotice(false);
          }
        },
        onOrnamentLimit: () => {
          setOrnamentLimitNotice(true);
        },
      });
      sceneRef.current = controller;

      actionsRef.current = createTreeActions(controller, {
        getSnow: () => snowRef.current,
        getLights: () => lightsRef.current,
        onSnowChange: (enabled) => setSnowEnabled(enabled),
        onLightsChange: (enabled) => {
          if (enabled !== lightsRef.current) {
            soundRef.current?.playLightToggle(enabled);
          }
          setLightsGlowing(enabled);
        },
        onFormationChange: (mode) => setFormation(mode),
        onThemeChange: (themeId) => {
          if (themeId !== 'pink') {
            prevThemeBeforePinkRef.current = themeId;
          }
          setTheme(themeId);
        },
        onSelectOrnament: (type) => {
          if (type) setSelectedOrnament(type);
        },
        onResetAll: () => {
          prevThemeBeforePinkRef.current = 'classic';
          setSnowEnabled(true);
          setLightsGlowing(true);
          setFormation('tree');
          setTheme('classic');
        },
      });
      actionsRef.current.selectOrnament('bauble');
    } catch {
      setWebglError('您的瀏覽器目前無法初始化 3D 畫面，請確認已開啟硬體加速或更換現代瀏覽器。');
    }

    return () => {
      actionsRef.current = null;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  const handleSelectOrnament = (type: OrnamentTypeId) => {
    actionsRef.current?.selectOrnament(type);
    setSelectedOrnament(type);
  };

  const handleAutoHang = () => {
    if (formation === 'galaxy') {
      actionsRef.current?.setFormation('tree');
    }
    actionsRef.current?.hangOrnamentAuto(selectedOrnament);
  };

  const handleClearOrnaments = () => {
    actionsRef.current?.clearOrnaments();
    setOrnamentLimitNotice(false);
  };

  const handleGestureRotate = (deltaRadians: number, isActive: boolean, damping: number) => {
    actionsRef.current?.applyGestureRotation(deltaRadians, isActive, damping);
  };

  const handlePinchPreview = (point: NormalizedPoint2D | null) => {
    actionsRef.current?.updatePinchPreview(point, selectedOrnamentRef.current);
  };

  const handlePinchDrop = (point: NormalizedPoint2D) => {
    actionsRef.current?.dropPinchOrnament(point, selectedOrnamentRef.current);
  };

  const handleSnowWind = (active: boolean, windForce: number, snowBoost: number) => {
    actionsRef.current?.setGestureSnowWind(active, windForce, snowBoost);
  };

  const handleGestureToggleLights = () => {
    actionsRef.current?.toggleLights();
  };

  const handleHeartGesture = () => {
    // Save previous non-pink tree and switch to Pink (#f9d4e3) + Apple Snow
    if (themeRef.current !== 'pink') {
      prevThemeBeforePinkRef.current = themeRef.current;
      actionsRef.current?.setTheme('pink');
      soundRef.current?.playLightToggle(true);
    }
  };

  const handleOpenPalmGesture = () => {
    // Single-hand five-fingers-open switches back to the previous Christmas tree when in pink mode
    if (themeRef.current === 'pink') {
      actionsRef.current?.setTheme(prevThemeBeforePinkRef.current || 'classic');
      soundRef.current?.playLightToggle(false);
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    soundRef.current?.setEnabled(next);
    setSoundEnabled(next);
  };

  const handleCollectGift = (giftId: BlindBoxGiftId) => {
    setCollectedGiftIds((prev) => addCollectedGiftId(giftId, prev));
  };

  const handleDraftWishChange = (raw: string) => {
    setDraftWish(clampWishText(raw, MAX_WISH_LENGTH));
    setWishNotice(null);
  };

  const handleSaveWish = () => {
    const persisted = saveWish(draftWish);
    setDraftWish(persisted);
    setSavedWish(persisted);
    setWishNotice(persisted ? '願望已保存在本機瀏覽器 ✨' : '已清除願望');
    window.setTimeout(() => setWishNotice(null), 2600);
  };

  const handleClearWish = () => {
    saveWish('');
    setDraftWish('');
    setSavedWish('');
    setWishNotice('已清除願望');
    window.setTimeout(() => setWishNotice(null), 2200);
  };

  const handleGenerateCard = async () => {
    const actions = actionsRef.current;
    if (!actions || isGeneratingCard) return;

    setIsGeneratingCard(true);
    setCardError(null);
    try {
      const snapshot = actions.captureSnapshot(1008, 858);
      if (!snapshot) {
        throw new Error('尚未準備好 3D 畫面');
      }
      const currentWish = draftWish.trim() ? clampWishText(draftWish.trim(), MAX_WISH_LENGTH) : savedWish;
      const { dataUrl } = await generateChristmasCardPng({
        treeCanvas: snapshot,
        themeId: theme,
        wish: currentWish,
        ornamentCount: actions.getOrnamentCount(),
      });
      setCardPreviewUrl(dataUrl);
      setMobileSheet('none');
    } catch {
      setCardError('產生聖誕卡時發生錯誤，請稍後再試。');
    } finally {
      setIsGeneratingCard(false);
    }
  };

  const handleDownloadCard = () => {
    if (!cardPreviewUrl) return;
    const link = document.createElement('a');
    link.href = cardPreviewUrl;
    link.download = `gesture-tree-${theme}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const currentThemeLabel = THEME_LABELS[theme] ?? '經典聖誕';
  const wishCharCount = countWishChars(draftWish);

  return (
    <div
      data-theme={theme}
      className="gt-canvas-stage relative h-full w-full overflow-hidden"
    >
      <LightGarland active={lightsGlowing} />
      <SubtleCornerMotifs />

      {/* Central Interactive 3D Canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 z-0 cursor-grab active:cursor-grabbing"
      />

      {webglError && (
        <div className="absolute inset-0 z-40 flex items-center justify-center p-6">
          <div className="gt-panel max-w-md rounded-2xl p-6 text-center">
            <div className="mx-auto mb-3 flex justify-center">
              <GdgBracketMark />
            </div>
            <h2 className="gt-ink text-lg font-bold">暫時無法顯示 3D 聖誕樹</h2>
            <p className="gt-ink-secondary mt-2 text-sm leading-relaxed">
              {webglError}
            </p>
          </div>
        </div>
      )}

      {/* Top Header */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-4 px-4 pt-6 pb-2 sm:px-6 sm:pt-7">
        <div className="pointer-events-auto flex items-center gap-2.5">
          <GdgBracketMark />
          <h1 className="gt-ink text-lg font-extrabold tracking-tight whitespace-nowrap sm:text-xl">
            Gesture Tree
          </h1>
        </div>

        <div className="hidden items-center gap-2 text-sm md:flex">
          <span className="gt-ink font-medium">打造你的互動聖誕樹</span>
          <span className="gt-ink-muted" aria-hidden="true">
            ·
          </span>
          <span className="gt-ink-secondary">掌心聖誕</span>
        </div>

        <div
          className="pointer-events-auto flex items-center gap-1.5 text-xs font-medium sm:gap-2"
          onPointerDown={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
        >
          <div className="hidden items-center gap-1.5 xl:flex" aria-live="polite">
            <span className="gt-ink-secondary">{currentThemeLabel}</span>
            <span className="gt-ink-muted" aria-hidden="true">
              ·
            </span>
            <span className="gt-ink-muted">
              {formation === 'galaxy' ? '星河模式' : '樹形模式'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setBlindBoxOpen(true)}
            aria-haspopup="dialog"
            className="gt-panel gt-btn gt-ink inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3"
          >
            <Gift className="h-3.5 w-3.5 text-[#ea4335] shrink-0" aria-hidden="true" />
            <span>盲盒</span>
            <span className="gt-ink-muted font-mono-code text-[10px]">
              {collectedGiftIds.length}/{BLIND_BOX_GIFTS.length}
            </span>
          </button>
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? '關閉音效' : '開啟音效'}
            title={soundEnabled ? '音效：開' : '音效：關'}
            className={`gt-panel gt-btn inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
              soundEnabled ? 'gt-btn-active-snow' : 'gt-ink-muted'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? '音效開' : '音效關'}</span>
          </button>
          <button
            type="button"
            onClick={() => setHowToPlayOpen(true)}
            aria-haspopup="dialog"
            className="gt-panel gt-btn gt-ink inline-flex min-h-[34px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3"
          >
            <HelpCircle className="h-3.5 w-3.5 text-[#4285f4] shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">怎麼玩</span>
          </button>
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-0 top-[66px] z-10 text-center md:hidden">
        <p className="gt-ink-secondary text-xs font-medium tracking-wide">
          打造你的互動聖誕樹 · {currentThemeLabel}
        </p>
      </div>

      {/* Desktop Left Ornament Tray */}
      <aside
        aria-label="裝飾盤"
        className="fixed left-5 top-[88px] z-20 hidden lg:block"
        onPointerDown={stopCanvasPropagation}
        onTouchStart={stopCanvasPropagation}
        onWheel={stopCanvasPropagation}
      >
        {leftOpen ? (
          <div className="gt-panel w-[236px] rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="gt-ink text-sm font-bold whitespace-nowrap">
                裝飾盤
              </h2>
              <button
                type="button"
                onClick={() => setLeftOpen(false)}
                aria-label="收合裝飾盤"
                className="gt-btn inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <OrnamentTrayContent
              selected={selectedOrnament}
              count={ornamentCount}
              isFull={ornamentCount >= MAX_ORNAMENTS}
              limitNotice={ornamentLimitNotice}
              formation={formation}
              onSelect={handleSelectOrnament}
              onAutoHang={handleAutoHang}
              onClear={handleClearOrnaments}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setLeftOpen(true)}
            className="gt-panel gt-ink inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
          >
            <PanelLeftOpen className="h-4 w-4 text-[#4285f4]" aria-hidden="true" />
            <span>裝飾盤 ({ornamentCount})</span>
          </button>
        )}
      </aside>

      {/* Desktop Right Panel: Wish/Card & Reserved Gesture Preview Tabs */}
      <aside
        aria-label="願望、聖誕卡與手勢預覽"
        className="fixed right-5 top-[88px] z-20 hidden lg:block"
        onPointerDown={stopCanvasPropagation}
        onTouchStart={stopCanvasPropagation}
        onWheel={stopCanvasPropagation}
      >
        {rightOpen ? (
          <div className="gt-panel w-[252px] rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="gt-soft-card flex flex-1 items-center gap-1 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setRightTab('wish')}
                  className={`flex-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    rightTab === 'wish' ? 'gt-btn-active-primary' : 'gt-btn'
                  }`}
                >
                  願望卡片
                </button>
                <button
                  type="button"
                  onClick={() => setRightTab('gesture')}
                  className={`flex-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    rightTab === 'gesture' ? 'gt-btn-active-primary' : 'gt-btn'
                  }`}
                >
                  手勢預覽
                </button>
              </div>
              <button
                type="button"
                onClick={() => setRightOpen(false)}
                aria-label="收合右側面板"
                className="gt-btn inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {rightTab === 'wish' ? (
              <WishAndCardContent
                draftWish={draftWish}
                savedWish={savedWish}
                charCount={wishCharCount}
                wishNotice={wishNotice}
                isGeneratingCard={isGeneratingCard}
                onDraftChange={handleDraftWishChange}
                onSaveWish={handleSaveWish}
                onClearWish={handleClearWish}
                onOpenCard={handleGenerateCard}
              />
            ) : (
              <GesturePreviewContent
                onRotateGesture={handleGestureRotate}
                onPinchPreview={handlePinchPreview}
                onPinchDrop={handlePinchDrop}
                onSnowWind={handleSnowWind}
                onToggleLights={handleGestureToggleLights}
                onHeartGesture={handleHeartGesture}
                onOpenPalmGesture={handleOpenPalmGesture}
                isPinkTheme={theme === 'pink'}
              />
            )}
            {cardError && (
              <p className="mt-2 text-xs text-[#ea4335]">{cardError}</p>
            )}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setRightOpen(true)}
            className="gt-panel gt-ink inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
          >
            <PanelRightOpen className="h-4 w-4 text-[#34a853]" aria-hidden="true" />
            <span>願望 / 手勢</span>
          </button>
        )}
      </aside>

      {/* Mobile Non-Blocking Expandable Sheet */}
      {mobileSheet !== 'none' && (
        <div
          className="fixed inset-x-0 bottom-[114px] z-30 px-3 lg:hidden"
          role="dialog"
          aria-label={
            mobileSheet === 'ornaments'
              ? '裝飾盤'
              : mobileSheet === 'wish'
              ? '寄一個願望與保存聖誕卡'
              : '手勢預覽'
          }
          onPointerDown={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
        >
          <div className="gt-panel mx-auto max-h-[62vh] max-w-md overflow-y-auto rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="gt-ink text-sm font-bold">
                {mobileSheet === 'ornaments'
                  ? '裝飾盤'
                  : mobileSheet === 'wish'
                  ? '願望與聖誕卡'
                  : '手勢預覽'}
              </h2>
              <button
                type="button"
                onClick={() => setMobileSheet('none')}
                aria-label="關閉面板"
                className="gt-btn inline-flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {mobileSheet === 'ornaments' ? (
              <OrnamentTrayContent
                selected={selectedOrnament}
                count={ornamentCount}
                isFull={ornamentCount >= MAX_ORNAMENTS}
                limitNotice={ornamentLimitNotice}
                formation={formation}
                onSelect={handleSelectOrnament}
                onAutoHang={handleAutoHang}
                onClear={handleClearOrnaments}
              />
            ) : mobileSheet === 'wish' ? (
              <WishAndCardContent
                draftWish={draftWish}
                savedWish={savedWish}
                charCount={wishCharCount}
                wishNotice={wishNotice}
                isGeneratingCard={isGeneratingCard}
                onDraftChange={handleDraftWishChange}
                onSaveWish={handleSaveWish}
                onClearWish={handleClearWish}
                onOpenCard={handleGenerateCard}
              />
            ) : (
              <GesturePreviewContent
                onRotateGesture={handleGestureRotate}
                onPinchPreview={handlePinchPreview}
                onPinchDrop={handlePinchDrop}
                onSnowWind={handleSnowWind}
                onToggleLights={handleGestureToggleLights}
                onHeartGesture={handleHeartGesture}
                onOpenPalmGesture={handleOpenPalmGesture}
                isPinkTheme={theme === 'pink'}
              />
            )}
          </div>
        </div>
      )}

      {/* Portrait PNG Christmas Card Preview Modal */}
      {cardPreviewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="聖誕卡預覽與下載"
          onPointerDown={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
        >
          <div className="gt-panel flex max-h-[92vh] w-full max-w-md flex-col rounded-2xl p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <h2 className="gt-ink text-base font-bold">聖誕卡預覽</h2>
                <p className="gt-ink-muted text-xs">1200 × 1500 直式 PNG</p>
              </div>
              <button
                type="button"
                onClick={() => setCardPreviewUrl(null)}
                aria-label="關閉預覽"
                className="gt-btn inline-flex h-9 w-9 items-center justify-center rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="gt-soft-card flex-1 overflow-hidden rounded-xl p-2 flex items-center justify-center">
              <img
                src={cardPreviewUrl}
                alt="Gesture Tree 專屬聖誕卡預覽"
                className="max-h-[62vh] w-auto rounded-lg object-contain shadow-sm"
              />
            </div>

            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadCard}
                className="gt-btn-active-primary inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>下載聖誕卡 PNG</span>
              </button>
              <button
                type="button"
                onClick={() => setCardPreviewUrl(null)}
                className="gt-btn gt-soft-card inline-flex min-h-[42px] items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold whitespace-nowrap cursor-pointer"
              >
                <span>關閉</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How-to-Play Modal */}
      {howToPlayOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="怎麼玩：Gesture Tree 互動指南"
          onPointerDown={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
          onClick={() => setHowToPlayOpen(false)}
        >
          <div
            className="gt-panel flex max-h-[88vh] w-full max-w-lg flex-col rounded-2xl p-5 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="gt-ink text-lg font-extrabold tracking-tight">怎麼玩</h2>
                <p className="gt-ink-muted mt-0.5 text-xs">
                  手勢魔法與滑鼠、觸控按鈕皆可獨立操作
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHowToPlayOpen(false)}
                aria-label="關閉玩法說明"
                className="gt-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4 overflow-y-auto pr-1 text-xs leading-relaxed">
              <section className="space-y-2">
                <h3 className="gt-ink text-sm font-bold">五種手勢魔法</h3>
                <p className="gt-ink-muted text-[11px]">
                  按下右側「開啟手勢魔法」後啟用。影像僅在瀏覽器本機處理，不需上傳。
                </p>
                <div className="gt-soft-card divide-y divide-black/10 rounded-xl px-3.5 py-1">
                  <div className="py-2.5">
                    <div className="gt-ink font-bold">1. 食指旋鈕（旋轉聖誕樹）</div>
                    <p className="gt-ink-secondary mt-0.5">
                      豎起食指、收起其他三指，像轉小旋鈕一樣輕轉手腕即可正反旋轉；放手後平順減速。可切換「輕鬆／標準／精準」三段靈敏度。
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="gt-ink font-bold">2. 捏合掛飾（拿起並放開吸附）</div>
                    <p className="gt-ink-secondary mt-0.5">
                      拇指與食指輕捏，直接拿起左側目前選取的裝飾並跟著指尖移動；放開時會自動吸附到附近的樹枝位置。每次捏合放開只掛一個，握拳不會誤判成捏合。
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="gt-ink font-bold">3. 單手五指打開（控風雪／切回上個樹）</div>
                    <p className="gt-ink-secondary mt-0.5">
                      張開五指手掌，手抬得越高雪量越大；左右揮動手掌會平滑帶出風向。目前為粉紅愛心樹時，單手張開五指就會切回上一個配色的聖誕樹。
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="gt-ink font-bold">4. 握拳切燈（切換燈光亮度）</div>
                    <p className="gt-ink-secondary mt-0.5">
                      短暫握拳即可切換燈串與星星亮度，放開後保持目前狀態。持續握拳只觸發一次，需重新張開手並經過冷卻後才能再次切換；剛入鏡的初始握拳不會誤觸。
                    </p>
                  </div>
                  <div className="py-2.5">
                    <div className="gt-ink font-bold">5. 單手比愛心（切至粉紅樹＋蘋果雪）</div>
                    <p className="gt-ink-secondary mt-0.5">
                      單手比出「手指愛心」（拇指與食指斜向靠近交叉、其餘三指收靠掌心）即可將聖誕樹轉為粉紅色 #f9d4e3 並落下蘋果雪花（此模式僅透過手勢觸發，無獨立按鍵）。要切回上一個聖誕樹，只要單手五指打開即可，或點選下方配色按鈕。
                    </p>
                  </div>
                </div>
              </section>

              <section className="space-y-1.5">
                <h3 className="gt-ink text-sm font-bold">手勢衝突保護</h3>
                <p className="gt-ink-secondary">
                  捏合掛飾期間會暫停旋轉與切燈；食指旋鈕期間不會觸發其他操作；各門檻皆以手掌大小比例計算，不同距離都能穩定辨識。
                </p>
              </section>

              <section className="space-y-1.5">
                <h3 className="gt-ink text-sm font-bold">滑鼠、觸控與按鈕操作</h3>
                <ul className="gt-ink-secondary list-disc space-y-1 pl-4">
                  <li>拖曳畫面左右旋轉聖誕樹，滾輪或雙指可縮放視角。</li>
                  <li>左側裝飾盤點選六種裝飾後，可直接點樹掛上或按「自動掛上」。</li>
                  <li>下方操作列可切換下雪、點燈、星河／聚攏、三種配色與重設場景。</li>
                  <li>「願望卡片」分頁支援輸入最多 60 字願望並匯出 1200 × 1500 直式聖誕卡 PNG。</li>
                </ul>
              </section>

              <p className="gt-divider gt-ink-muted border-t pt-2.5 text-[11px]">
                提醒：瀏覽器攝影機權限需在 HTTPS 或 localhost 環境下運作，請勿直接以 file:// 開啟。
              </p>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setHowToPlayOpen(false)}
                className="gt-btn-active-primary inline-flex min-h-[38px] items-center justify-center rounded-xl px-5 py-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4]"
              >
                我知道了
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blind Box Surprise Modal */}
      <BlindBoxModal
        open={blindBoxOpen}
        collectedIds={collectedGiftIds}
        onClose={() => setBlindBoxOpen(false)}
        onCollectGift={handleCollectGift}
        onBoxTap={(step) => soundRef.current?.playBoxTap(step)}
        onBoxReveal={() => soundRef.current?.playBoxReveal()}
      />

      {/* Bottom Scene Control Dock */}
      <footer
        className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex flex-col items-center gap-1.5 px-2.5 sm:bottom-4"
        aria-label="場景控制列"
      >
        <div
          className="pointer-events-auto gt-panel flex max-w-[97vw] flex-wrap items-center justify-center gap-1 rounded-2xl p-1.5 lg:flex-nowrap lg:gap-1.5"
          onPointerDown={stopCanvasPropagation}
          onPointerMove={stopCanvasPropagation}
          onTouchStart={stopCanvasPropagation}
          onTouchMove={stopCanvasPropagation}
          onWheel={stopCanvasPropagation}
        >
          <button
            type="button"
            onClick={() => actionsRef.current?.toggleSnow()}
            aria-pressed={snowEnabled}
            className={`gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3 ${
              snowEnabled ? 'gt-btn-active-snow' : ''
            }`}
          >
            <Snowflake className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{snowEnabled ? '下雪：開' : '下雪：關'}</span>
          </button>

          <button
            type="button"
            onClick={() => actionsRef.current?.toggleLights()}
            aria-pressed={lightsGlowing}
            className={`gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3 ${
              lightsGlowing ? 'gt-btn-active-light' : ''
            }`}
          >
            <Lightbulb className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{lightsGlowing ? '點燈：亮' : '點燈：柔'}</span>
          </button>

          <button
            type="button"
            onClick={() => actionsRef.current?.setFormation('galaxy')}
            aria-pressed={formation === 'galaxy'}
            className={`gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3 ${
              formation === 'galaxy' ? 'gt-btn-active-galaxy' : ''
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>星河</span>
          </button>

          <button
            type="button"
            onClick={() => actionsRef.current?.setFormation('tree')}
            aria-pressed={formation === 'tree'}
            className={`gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3 ${
              formation === 'tree' ? 'gt-btn-active-primary' : ''
            }`}
          >
            <Trees className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>聚攏</span>
          </button>

          <span
            className="gt-divider mx-0.5 hidden h-5 border-l lg:inline-block"
            aria-hidden="true"
          />

          <div
            role="group"
            aria-label="切換配色主題"
            className="flex items-center gap-1"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => actionsRef.current?.setTheme(opt.id)}
                  aria-pressed={active}
                  className={`gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
                    active ? 'gt-btn-active-primary' : ''
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full border border-white/60"
                    style={{ backgroundColor: opt.swatch }}
                    aria-hidden="true"
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <span
            className="gt-divider mx-0.5 hidden h-5 border-l lg:inline-block"
            aria-hidden="true"
          />

          <button
            type="button"
            onClick={() => actionsRef.current?.resetAll()}
            className="gt-btn inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] sm:px-3"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>重設</span>
          </button>

          {/* Compact mobile toggles */}
          <button
            type="button"
            onClick={() =>
              setMobileSheet((prev) => (prev === 'ornaments' ? 'none' : 'ornaments'))
            }
            aria-expanded={mobileSheet === 'ornaments'}
            className={`gt-btn inline-flex min-h-[38px] items-center rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer lg:hidden ${
              mobileSheet === 'ornaments' ? 'gt-btn-active-primary' : ''
            }`}
          >
            <span>裝飾盤</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setMobileSheet((prev) => (prev === 'wish' ? 'none' : 'wish'))
            }
            aria-expanded={mobileSheet === 'wish'}
            className={`gt-btn inline-flex min-h-[38px] items-center rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer lg:hidden ${
              mobileSheet === 'wish' ? 'gt-btn-active-primary' : ''
            }`}
          >
            <span>願望 / 卡片</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setMobileSheet((prev) => (prev === 'gesture' ? 'none' : 'gesture'))
            }
            aria-expanded={mobileSheet === 'gesture'}
            className={`gt-btn inline-flex min-h-[38px] items-center rounded-xl px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer lg:hidden ${
              mobileSheet === 'gesture' ? 'gt-btn-active-primary' : ''
            }`}
          >
            <span>手勢</span>
          </button>
        </div>

        <p className="gt-ink-muted hidden text-[11px] font-medium sm:block">
          拖曳左右旋轉
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          點按樹上掛上裝飾
          <span className="mx-1.5" aria-hidden="true">
            ·
          </span>
          滾輪縮放視角
        </p>
      </footer>
    </div>
  );
}
