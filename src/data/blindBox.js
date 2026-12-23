export const BLIND_BOX_STORAGE_KEY = 'gesture-tree-gifts-v1';

export const BLIND_BOX_GIFTS = Object.freeze([
  {
    id: 'git-branch',
    number: '01',
    title: '永不衝突的 Git 分支',
    blessing: '祝你每一次 merge，都剛剛好。',
    accent: '#4285F4',
    accentSoft: '#E8F0FE',
    secondary: '#34A853',
    icon: 'branch',
    tag: 'GDG 藍 · 開發者祝福',
  },
  {
    id: 'vanishing-bug',
    number: '02',
    title: '自動消失的 Bug',
    blessing: '今天的錯誤，明天自己請假。',
    accent: '#34A853',
    accentSoft: '#E6F4EA',
    secondary: '#FBBC04',
    icon: 'bug',
    tag: 'GDG 綠 · 平安夜限定',
  },
  {
    id: 'deploy-bell',
    number: '03',
    title: '一次就過的部署鈴鐺',
    blessing: '願每次發布，都亮起綠燈。',
    accent: '#FBBC04',
    accentSoft: '#FEF7E0',
    secondary: '#34A853',
    icon: 'bell',
    tag: 'GDG 黃 · 順利上線',
  },
  {
    id: 'inspiration-candy',
    number: '04',
    title: '靈感補充糖果',
    blessing: '卡住的時候，先補一點甜。',
    accent: '#EA4335',
    accentSoft: '#FCE8E6',
    secondary: '#FBBC04',
    icon: 'candy',
    tag: 'GDG 紅 · 創意滿格',
  },
  {
    id: 'no-overtime-sock',
    number: '05',
    title: '自動拒絕加班襪',
    blessing: '所有「方便嗎」，都變成「明年再說」。',
    accent: '#34A853',
    accentSoft: '#E6F4EA',
    secondary: '#EA4335',
    icon: 'sock',
    tag: 'GDG 綠 · 準時下班',
  },
  {
    id: 'infinite-cocoa',
    number: '06',
    title: '無限續杯熱可可',
    blessing: '給每一個還在努力的深夜。',
    accent: '#EA4335',
    accentSoft: '#FCE8E6',
    secondary: '#4285F4',
    icon: 'cocoa',
    tag: 'GDG 紅 · 暖心陪伴',
  },
  {
    id: 'lucky-star',
    number: '07',
    title: '聖誕幸運星',
    blessing: '願你的下一個點子，比想像中更閃亮。',
    accent: '#FBBC04',
    accentSoft: '#FEF7E0',
    secondary: '#4285F4',
    icon: 'star',
    tag: 'GDG 黃 · 星光祈願',
  },
]);

const VALID_IDS = new Set(BLIND_BOX_GIFTS.map((g) => g.id));

export function getGiftById(id) {
  return BLIND_BOX_GIFTS.find((g) => g.id === id) || null;
}

/**
 * Picks a gift prioritizing uncollected items until all 7 are collected.
 * Guarantees zero duplicates before the full collection is complete.
 */
export function pickBlindBoxGift(collectedIds = [], rng = Math.random) {
  const owned = new Set(collectedIds.filter((id) => VALID_IDS.has(id)));
  const remaining = BLIND_BOX_GIFTS.filter((g) => !owned.has(g.id));
  const pool = remaining.length > 0 ? remaining : BLIND_BOX_GIFTS;
  const raw = Number(rng());
  const clamped = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999) : 0;
  return pool[Math.floor(clamped * pool.length)];
}

export function loadCollectedGiftIds(storage) {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return [];
  try {
    const raw = store.getItem(BLIND_BOX_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const dedup = [];
    for (const id of parsed) {
      if (typeof id === 'string' && VALID_IDS.has(id) && !dedup.includes(id)) {
        dedup.push(id);
      }
    }
    return dedup;
  } catch {
    return [];
  }
}

export function saveCollectedGiftIds(ids, storage) {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  const clean = [];
  if (Array.isArray(ids)) {
    for (const id of ids) {
      if (typeof id === 'string' && VALID_IDS.has(id) && !clean.includes(id)) {
        clean.push(id);
      }
    }
  }
  if (!store) return clean;
  try {
    store.setItem(BLIND_BOX_STORAGE_KEY, JSON.stringify(clean));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
  return clean;
}

export function addCollectedGiftId(giftId, currentIds = [], storage) {
  if (!VALID_IDS.has(giftId)) return loadCollectedGiftIds(storage);
  if (currentIds.includes(giftId)) return [...currentIds];
  const next = [...currentIds, giftId];
  return saveCollectedGiftIds(next, storage);
}
