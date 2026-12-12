import { SECT_META } from './defaults';
import { SectType, SettingsConfig } from './types';

export const JENSEN_BUNDLED_ASSETS = [
  'assets/jensen.png',
  'assets/jensen-2.png',
  'assets/jensen.jpg'
];

let lastJensenPicked = '';

export function getCharacterImagePool(sect: SectType, settings: SettingsConfig): string[] {
  const custom = settings.customImages?.[sect];
  if (sect === 'agi_cult') {
    const bundledUrls = JENSEN_BUNDLED_ASSETS.map((p) => chrome.runtime.getURL(p));
    return custom ? [custom, ...bundledUrls] : bundledUrls;
  }
  if (custom) return [custom];
  return [chrome.runtime.getURL(SECT_META[sect].defaultAvatarAsset)];
}

export function pickRandomCharacterUrl(
  sect: SectType,
  settings: SettingsConfig,
  avoidUrl?: string
): string {
  const pool = getCharacterImagePool(sect, settings);
  if (pool.length <= 1) {
    return pool[0] || getCharacterFallbackUrl(sect);
  }
  const prev = avoidUrl || (sect === 'agi_cult' ? lastJensenPicked : '');
  const candidates = pool.filter((u) => u !== prev);
  const list = candidates.length > 0 ? candidates : pool;
  const chosen = list[Math.floor(Math.random() * list.length)];
  if (sect === 'agi_cult') {
    lastJensenPicked = chosen;
  }
  return chosen;
}

export function getCharacterPrimaryUrl(sect: SectType, settings: SettingsConfig): string {
  return pickRandomCharacterUrl(sect, settings);
}

export function getCharacterFallbackUrl(sect: SectType): string {
  if (sect === 'agi_cult') {
    return chrome.runtime.getURL('assets/jensen-fallback.svg');
  }
  if (sect === 'christianity') {
    return chrome.runtime.getURL('assets/priest.svg');
  }
  return chrome.runtime.getURL('assets/monk.svg');
}

export function getSinTargetAssetUrl(sect: SectType | null): string {
  if (sect === 'christianity') {
    return chrome.runtime.getURL('assets/winged-bell.svg');
  }
  if (sect === 'agi_cult') {
    return chrome.runtime.getURL('assets/silicon-chip.svg');
  }
  return chrome.runtime.getURL('assets/wooden-fish.svg');
}
