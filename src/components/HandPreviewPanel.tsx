import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Hand } from 'lucide-react';
import {
  createHandTracker,
  isCameraContextSupported,
  type HandTrackerController,
  type HandTrackerStatusPayload,
} from '../vision/handTracker.js';
import {
  DEFAULT_KNOB_PRESET,
  KNOB_PRESETS,
  type KnobPresetId,
} from '../vision/knobGesture.js';
import {
  createGestureEngine,
  type GestureEngineController,
  type GestureModeId,
  type NormalizedPoint2D,
} from '../vision/gestureEngine.js';

const PRESET_LIST: ReadonlyArray<KnobPresetId> = ['relaxed', 'standard', 'precise'];

interface HandPreviewPanelProps {
  onRotateGesture?: (deltaRadians: number, isActive: boolean, damping: number) => void;
  onPinchPreview?: (point: NormalizedPoint2D | null) => void;
  onPinchDrop?: (point: NormalizedPoint2D) => void;
  onSnowWind?: (active: boolean, windForce: number, snowBoost: number) => void;
  onToggleLights?: () => void;
  onHeartGesture?: () => void;
  onOpenPalmGesture?: () => void;
  isPinkTheme?: boolean;
}

function getStatusText(
  state: HandTrackerStatusPayload,
  mode: GestureModeId,
  isPinkTheme: boolean
): string {
  switch (state.status) {
    case 'loading-camera':
      return '載入中：正在請求攝影機權限';
    case 'loading-model':
      return '載入中：正在下載手部模型';
    case 'loading-cpu':
      return '載入中：GPU 不可用，改用 CPU';
    case 'no-hand':
      return '尚未看到手';
    case 'detected':
      if (mode === 'pinch') return '捏合拿起裝飾，放開掛上';
      if (mode === 'knob-turn') return '食指旋鈕轉動中';
      if (mode === 'knob') return '食指旋鈕就緒，輕轉手腕';
      if (mode === 'wind') {
        return isPinkTheme ? '五指張開：切回上一個聖誕樹' : '張掌控制風雪';
      }
      if (mode === 'fist') return '握拳切換燈光';
      if (mode === 'heart') return '單手比愛心：粉紅樹＋蘋果雪';
      return `偵測到手（${state.handCount} 隻手）`;
    case 'error-insecure':
      return '需使用 HTTPS 或 localhost';
    case 'error-denied':
      return '無法存取攝影機';
    case 'error-model':
      return '模型載入失敗';
    case 'idle':
    default:
      return '尚未開啟';
  }
}

function getStatusColorClass(
  state: HandTrackerStatusPayload,
  mode: GestureModeId,
  isError: boolean
): string {
  if (isError) return 'text-[#ea4335]';
  if (state.status !== 'detected') return 'gt-ink-secondary';
  if (mode === 'knob-turn' || mode === 'knob') return 'text-[#c28200]';
  if (mode === 'pinch') return 'text-[#ea4335]';
  if (mode === 'wind') return 'text-[#4285f4]';
  if (mode === 'fist') return 'text-[#c28200]';
  if (mode === 'heart') return 'text-[#db4b83]';
  return 'text-[#34a853]';
}

export function HandPreviewPanel({
  onRotateGesture,
  onPinchPreview,
  onPinchDrop,
  onSnowWind,
  onToggleLights,
  onHeartGesture,
  onOpenPalmGesture,
  isPinkTheme = false,
}: HandPreviewPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackerRef = useRef<HandTrackerController | null>(null);
  const engineRef = useRef<GestureEngineController | null>(null);

  const rotateCbRef = useRef(onRotateGesture);
  const pinchPreviewCbRef = useRef(onPinchPreview);
  const pinchDropCbRef = useRef(onPinchDrop);
  const snowWindCbRef = useRef(onSnowWind);
  const toggleLightsCbRef = useRef(onToggleLights);
  const heartCbRef = useRef(onHeartGesture);
  const openPalmCbRef = useRef(onOpenPalmGesture);

  rotateCbRef.current = onRotateGesture;
  pinchPreviewCbRef.current = onPinchPreview;
  pinchDropCbRef.current = onPinchDrop;
  snowWindCbRef.current = onSnowWind;
  toggleLightsCbRef.current = onToggleLights;
  heartCbRef.current = onHeartGesture;
  openPalmCbRef.current = onOpenPalmGesture;

  const [cameraActive, setCameraActive] = useState(false);
  const [preset, setPreset] = useState<KnobPresetId>(DEFAULT_KNOB_PRESET);
  const [gestureMode, setGestureMode] = useState<GestureModeId>('idle');
  const [statusState, setStatusState] = useState<HandTrackerStatusPayload>({
    status: 'idle',
    delegate: null,
    handCount: 0,
    message: null,
  });

  useEffect(() => {
    const engine = createGestureEngine(DEFAULT_KNOB_PRESET);
    engineRef.current = engine;
    let lastUiMode: GestureModeId = 'idle';

    const clearTransientOutputs = () => {
      rotateCbRef.current?.(0, false, engine.getKnobPreset().releaseDamping);
      pinchPreviewCbRef.current?.(null);
      snowWindCbRef.current?.(false, 0, 0);
    };

    const tracker = createHandTracker({
      onStatusChange: (payload) => {
        setStatusState(payload);
        if (
          payload.status === 'idle' ||
          payload.status === 'error-insecure' ||
          payload.status === 'error-denied' ||
          payload.status === 'error-model'
        ) {
          setCameraActive(false);
          engine.reset();
          clearTransientOutputs();
          if (lastUiMode !== 'idle') {
            lastUiMode = 'idle';
            setGestureMode('idle');
          }
        }
      },
      onHandsDetected: (hands, handednesses, timestampMs) => {
        const res = engine.update(hands, timestampMs ?? performance.now(), handednesses);

        rotateCbRef.current?.(
          res.knob.deltaRotation,
          res.knob.active,
          res.knob.damping
        );
        pinchPreviewCbRef.current?.(res.pinch.active ? res.pinch.point : null);
        if (res.pinch.dropAt) {
          pinchDropCbRef.current?.(res.pinch.dropAt);
        }
        snowWindCbRef.current?.(
          res.wind.active,
          res.wind.windForce,
          res.wind.snowBoost
        );
        if (res.toggleLights) {
          toggleLightsCbRef.current?.();
        }
        if (res.triggerHeart) {
          heartCbRef.current?.();
        }
        if (res.triggerOpenPalm) {
          openPalmCbRef.current?.();
        }

        if (res.mode !== lastUiMode) {
          lastUiMode = res.mode;
          setGestureMode(res.mode);
        }

        return { handIndex: res.activeHandIndex, mode: res.mode };
      },
    });
    trackerRef.current = tracker;

    return () => {
      engine.reset();
      clearTransientOutputs();
      tracker.dispose();
      trackerRef.current = null;
      engineRef.current = null;
    };
  }, []);

  const handlePresetChange = (nextPreset: KnobPresetId) => {
    setPreset(nextPreset);
    engineRef.current?.setKnobPreset(nextPreset);
  };

  const isBusy =
    statusState.status === 'loading-camera' ||
    statusState.status === 'loading-model' ||
    statusState.status === 'loading-cpu';

  const handleToggleCamera = async () => {
    const tracker = trackerRef.current;
    const videoEl = videoRef.current;
    const canvasEl = canvasRef.current;
    if (!tracker || !videoEl || !canvasEl) return;

    if (cameraActive || isBusy) {
      engineRef.current?.reset();
      rotateCbRef.current?.(
        0,
        false,
        engineRef.current?.getKnobPreset().releaseDamping ?? 4.8
      );
      pinchPreviewCbRef.current?.(null);
      snowWindCbRef.current?.(false, 0, 0);
      tracker.stop();
      setCameraActive(false);
      setGestureMode('idle');
      return;
    }

    engineRef.current?.reset();
    setCameraActive(true);
    const ok = await tracker.start(videoEl, canvasEl);
    if (!ok) {
      setCameraActive(false);
    }
  };

  const secureSupported = isCameraContextSupported();
  const isError =
    statusState.status === 'error-insecure' ||
    statusState.status === 'error-denied' ||
    statusState.status === 'error-model';

  return (
    <div className="space-y-3">
      {/* Stabilized real status line (unboxed typography, zero pulsing dots) */}
      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          className={`font-semibold ${getStatusColorClass(statusState, gestureMode, isError)}`}
          aria-live="polite"
        >
          {getStatusText(statusState, gestureMode, isPinkTheme)}
        </span>
        {statusState.delegate && cameraActive && (
          <span className="gt-ink-muted font-mono-code text-[10px]">
            {statusState.delegate}
          </span>
        )}
      </div>

      {/* Mirrored 4:3 Camera Preview + Skeleton & Four-Color Joint Overlay */}
      <div className="gt-soft-card relative aspect-[4/3] w-full overflow-hidden rounded-xl">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            cameraActive ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ transform: 'scaleX(-1)' }}
        />
        <canvas
          ref={canvasRef}
          aria-label="鏡像手部骨架與四色關節點預覽"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {!cameraActive && !isBusy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <Hand className="gt-ink-muted mb-1.5 h-8 w-8 opacity-65" aria-hidden="true" />
            <div className="gt-ink-secondary text-xs font-medium">
              鏡像手勢預覽框
            </div>
            <div className="gt-ink-muted mt-0.5 text-[11px]">
              食指豎起，輕轉手腕
            </div>
          </div>
        )}

        {isBusy && (
          <div className="gt-soft-card absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
            <div className="gt-ink text-xs font-semibold">
              {getStatusText(statusState, gestureMode, isPinkTheme)}
            </div>
            <div className="gt-ink-muted mt-1 text-[11px]">
              首次開啟需下載模型檔案
            </div>
          </div>
        )}
      </div>

      {/* Action button (requests permission strictly on user click) */}
      <button
        type="button"
        onClick={handleToggleCamera}
        className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
          cameraActive || isBusy
            ? 'bg-[#ea4335] text-white hover:opacity-92'
            : 'gt-btn-active-primary hover:opacity-92'
        }`}
      >
        {cameraActive || isBusy ? (
          <>
            <CameraOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>關閉攝影機</span>
          </>
        ) : (
          <>
            <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>開啟手勢魔法</span>
          </>
        )}
      </button>

      {/* Sensitivity mode selector (default: 輕鬆) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[11px]">
          <span className="gt-ink-muted font-medium">旋轉靈敏度</span>
          <span className="gt-ink-secondary font-medium">食指豎起，輕轉手腕</span>
        </div>
        <div
          role="group"
          aria-label="選擇食指旋轉靈敏度"
          className="gt-soft-card grid grid-cols-3 gap-1 rounded-xl p-1"
        >
          {PRESET_LIST.map((id) => {
            const p = KNOB_PRESETS[id];
            const active = preset === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handlePresetChange(id)}
                aria-pressed={active}
                className={`min-h-[32px] rounded-lg px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#4285f4] ${
                  active ? 'gt-btn-active-primary' : 'gt-btn'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact 4-gesture quick cheat sheet */}
      <dl className="gt-divider gt-ink-secondary space-y-1 border-t pt-2.5 text-[11px]">
        <div className="flex items-center justify-between gap-2">
          <dt className="gt-ink font-semibold whitespace-nowrap">食指旋鈕</dt>
          <dd className="gt-ink-muted text-right">輕轉手腕旋轉</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="gt-ink font-semibold whitespace-nowrap">捏合掛飾</dt>
          <dd className="gt-ink-muted text-right">拿起後放開吸附</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="gt-ink font-semibold whitespace-nowrap">單手五指張開</dt>
          <dd className="gt-ink-muted text-right">控風雪・切回上個樹</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="gt-ink font-semibold whitespace-nowrap">握拳切燈</dt>
          <dd className="gt-ink-muted text-right">短握一次切換亮度</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="gt-ink font-semibold whitespace-nowrap">單手比愛心</dt>
          <dd className="gt-ink-muted text-right">切至粉紅樹＋蘋果雪</dd>
        </div>
      </dl>

      {/* Error message */}
      {statusState.message && (
        <p
          className="gt-alert-error rounded-xl px-2.5 py-2 text-[11px] leading-relaxed"
          role="alert"
        >
          {statusState.message}
        </p>
      )}

      {/* Privacy & environment reminder */}
      <div className="gt-divider gt-ink-muted space-y-1 border-t pt-2 text-[11px] leading-relaxed">
        <p>影像僅在本機瀏覽器處理，不會上傳。</p>
        {!secureSupported && (
          <p>提醒：攝影機需使用 HTTPS 或 localhost，無法直接用 file:// 開啟。</p>
        )}
      </div>
    </div>
  );
}
