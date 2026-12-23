export interface SoundFxController {
  isEnabled(): boolean;
  setEnabled(next: boolean): void;
  playOrnament(): void;
  playLightToggle(isBright: boolean): void;
  playBoxTap(step?: number): void;
  playBoxReveal(): void;
  dispose(): void;
}

export declare function createSoundFx(): SoundFxController;
