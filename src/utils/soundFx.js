/**
 * Lightweight Web Audio synthesizer for Gesture Tree festive SFX.
 * - Off by default
 * - Never requests microphone permission
 * - Lazily initializes AudioContext strictly after a user interaction
 */
export function createSoundFx() {
  let enabled = false;
  let ctx = null;

  function ensureContext() {
    if (!enabled) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, startOffset, duration, gainPeak = 0.08, type = 'sine', endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;
    try {
      const now = audio.currentTime + startOffset;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch {
      // Fail silently if audio output is restricted
    }
  }

  return {
    isEnabled: () => enabled,
    setEnabled(next) {
      enabled = Boolean(next);
      if (enabled) {
        ensureContext();
        // Gentle confirmation chime on manual enable
        playTone(659.25, 0, 0.14, 0.055, 'triangle');
        playTone(880, 0.07, 0.2, 0.05, 'sine');
      }
    },
    playOrnament() {
      if (!enabled) return;
      playTone(1046.5, 0, 0.16, 0.06, 'sine');
      playTone(1567.98, 0.025, 0.24, 0.038, 'triangle');
    },
    playLightToggle(isBright) {
      if (!enabled) return;
      if (isBright) {
        playTone(587.33, 0, 0.14, 0.05, 'sine');
        playTone(880, 0.06, 0.2, 0.05, 'sine');
        playTone(1174.66, 0.12, 0.28, 0.04, 'triangle');
      } else {
        playTone(783.99, 0, 0.16, 0.045, 'sine');
        playTone(523.25, 0.07, 0.24, 0.04, 'sine');
      }
    },
    playBoxTap(step = 1) {
      if (!enabled) return;
      const baseFreq = step === 1 ? 320 : step === 2 ? 410 : 520;
      playTone(baseFreq, 0, 0.11, 0.07, 'triangle', baseFreq * 1.25);
      playTone(baseFreq * 1.8, 0.02, 0.09, 0.028, 'sine');
    },
    playBoxReveal() {
      if (!enabled) return;
      // Short festive C-major sparkle arpeggio
      playTone(523.25, 0, 0.22, 0.065, 'triangle');
      playTone(659.25, 0.07, 0.24, 0.06, 'triangle');
      playTone(783.99, 0.14, 0.26, 0.06, 'sine');
      playTone(1046.5, 0.21, 0.42, 0.065, 'sine');
    },
    dispose() {
      if (ctx) {
        try {
          ctx.close().catch(() => {});
        } catch {
          // ignore
        }
        ctx = null;
      }
    },
  };
}
