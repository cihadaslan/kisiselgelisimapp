// Otomatik üretildi: scripts/gen-breath-sounds.py. Her dosya bir nefes döngüsü: alış + 1 sn geçiş + veriş.
export const BELL = require('../../assets/sounds/bell.m4a');

export const INHALE_OPTIONS = [3, 4, 5, 6];
export const EXHALE_OPTIONS = [4, 5, 6, 7, 8];
export const PEAK_SEC = 1;

const CYCLES: Record<string, number> = {
  '3-4': require('../../assets/sounds/karin-3-4.m4a'),
  '3-5': require('../../assets/sounds/karin-3-5.m4a'),
  '3-6': require('../../assets/sounds/karin-3-6.m4a'),
  '3-7': require('../../assets/sounds/karin-3-7.m4a'),
  '3-8': require('../../assets/sounds/karin-3-8.m4a'),
  '4-4': require('../../assets/sounds/karin-4-4.m4a'),
  '4-5': require('../../assets/sounds/karin-4-5.m4a'),
  '4-6': require('../../assets/sounds/karin-4-6.m4a'),
  '4-7': require('../../assets/sounds/karin-4-7.m4a'),
  '4-8': require('../../assets/sounds/karin-4-8.m4a'),
  '5-4': require('../../assets/sounds/karin-5-4.m4a'),
  '5-5': require('../../assets/sounds/karin-5-5.m4a'),
  '5-6': require('../../assets/sounds/karin-5-6.m4a'),
  '5-7': require('../../assets/sounds/karin-5-7.m4a'),
  '5-8': require('../../assets/sounds/karin-5-8.m4a'),
  '6-4': require('../../assets/sounds/karin-6-4.m4a'),
  '6-5': require('../../assets/sounds/karin-6-5.m4a'),
  '6-6': require('../../assets/sounds/karin-6-6.m4a'),
  '6-7': require('../../assets/sounds/karin-6-7.m4a'),
  '6-8': require('../../assets/sounds/karin-6-8.m4a'),
};

export function cycleSound(inhale: number, exhale: number): number {
  return CYCLES[`${inhale}-${exhale}`] ?? CYCLES['4-6'];
}
