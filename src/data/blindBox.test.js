import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  addCollectedGiftId,
  BLIND_BOX_GIFTS,
  loadCollectedGiftIds,
  pickBlindBoxGift,
} from './blindBox.js';

function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => {
      map.set(k, String(v));
    },
  };
}

describe('blind box collection & non-duplicate guarantee', () => {
  it('defines all 7 requested gifts with titles and blessings', () => {
    assert.equal(BLIND_BOX_GIFTS.length, 7);
    const titles = BLIND_BOX_GIFTS.map((g) => g.title);
    assert.ok(titles.includes('永不衝突的 Git 分支'));
    assert.ok(titles.includes('自動消失的 Bug'));
    assert.ok(titles.includes('一次就過的部署鈴鐺'));
    assert.ok(titles.includes('靈感補充糖果'));
    assert.ok(titles.includes('自動拒絕加班襪'));
    assert.ok(titles.includes('無限續杯熱可可'));
    assert.ok(titles.includes('聖誕幸運星'));
  });

  it('never repeats a gift until all 7 are collected', () => {
    const store = createMemoryStorage();
    let collected = loadCollectedGiftIds(store);
    const drawnIds = [];

    for (let i = 0; i < 7; i++) {
      // Even with a fixed RNG always returning 0, uncollected pool forces uniqueness!
      const gift = pickBlindBoxGift(collected, () => 0);
      assert.equal(drawnIds.includes(gift.id), false, `Duplicate gift before completing set: ${gift.id}`);
      drawnIds.push(gift.id);
      collected = addCollectedGiftId(gift.id, collected, store);
    }

    assert.equal(collected.length, 7);
    assert.equal(new Set(collected).size, 7);
    // Persisted cleanly in storage
    assert.deepEqual(loadCollectedGiftIds(store), collected);

    // After completing all 7, subsequent draws still return a valid gift
    const bonus = pickBlindBoxGift(collected, () => 0.42);
    assert.ok(BLIND_BOX_GIFTS.some((g) => g.id === bonus.id));
  });

  it('sanitizes invalid entries when loading from storage', () => {
    const store = createMemoryStorage();
    store.setItem('gesture-tree-gifts-v1', JSON.stringify(['git-branch', 'fake-id', 'git-branch', 123]));
    assert.deepEqual(loadCollectedGiftIds(store), ['git-branch']);
  });
});
