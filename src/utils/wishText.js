export const MAX_WISH_LENGTH = 60;
export const WISH_STORAGE_KEY = 'gesture-tree-wish-v1';

/**
 * Splits a string into user-perceived grapheme clusters so Traditional Chinese
 * characters and multi-codepoint emojis are counted and sliced accurately.
 * @param {string} text
 * @returns {string[]}
 */
export function splitGraphemes(text) {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function') {
    const segmenter = new Intl.Segmenter('zh-Hant', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Returns the user-perceived character count (max 60).
 * @param {string} text
 * @returns {number}
 */
export function countWishChars(text) {
  return splitGraphemes(text).length;
}

/**
 * Safely truncates text to max grapheme clusters without splitting emojis.
 * @param {string} text
 * @param {number} [max]
 * @returns {string}
 */
export function clampWishText(text, max = MAX_WISH_LENGTH) {
  const normalized = String(text ?? '').replace(/\r\n/g, '\n');
  const graphemes = splitGraphemes(normalized);
  if (graphemes.length <= max) return normalized;
  return graphemes.slice(0, max).join('');
}

/**
 * Loads the saved wish safely from localStorage.
 * @returns {string}
 */
export function loadSavedWish() {
  try {
    const raw = window.localStorage.getItem(WISH_STORAGE_KEY);
    if (!raw) return '';
    return clampWishText(raw, MAX_WISH_LENGTH);
  } catch {
    return '';
  }
}

/**
 * Saves or removes the wish in localStorage safely.
 * @param {string} wish
 */
export function saveWish(wish) {
  try {
    const clean = clampWishText(wish.trim(), MAX_WISH_LENGTH);
    if (!clean) {
      window.localStorage.removeItem(WISH_STORAGE_KEY);
      return '';
    }
    window.localStorage.setItem(WISH_STORAGE_KEY, clean);
    return clean;
  } catch {
    return clampWishText(wish.trim(), MAX_WISH_LENGTH);
  }
}
