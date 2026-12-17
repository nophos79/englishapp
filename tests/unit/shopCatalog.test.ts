import { describe, expect, it } from 'vitest';
import {
  ALL_AVATARS,
  AVATAR_FRAMES,
  computeSpentCoins,
  getShopItemPrice,
  isItemOwned,
  shopItemKey,
  STUDENT_THEMES,
  STUDENT_TITLES,
} from '../../src/components/ui/Avatars';
import type { StudentCosmetics } from '../../src/domain/types';

describe('shopCatalog', () => {
  it('contains expanded counts for avatars, themes, frames, and titles', () => {
    expect(ALL_AVATARS).toHaveLength(20);
    expect(STUDENT_THEMES).toHaveLength(8);
    expect(AVATAR_FRAMES).toHaveLength(8);
    expect(STUDENT_TITLES).toHaveLength(10);
  });

  it('computes spent coins without double counting duplicates', () => {
    const spent = computeSpentCoins([
      shopItemKey('avatar', 'corgi'), // 40
      shopItemKey('theme', 'london'), // 90
      shopItemKey('avatar', 'corgi'), // duplicate ignored
      shopItemKey('frame', 'gold'), // 180
      shopItemKey('title', 'verb_master'), // 300
    ]);
    expect(spent).toBe(40 + 90 + 180 + 300);
    expect(getShopItemPrice(shopItemKey('avatar', 'owl'))).toBe(0);
    expect(getShopItemPrice(shopItemKey('theme', 'galaxy'))).toBe(750);
  });

  it('treats free items, owned items, and grandfathered equipped items as owned', () => {
    const cosmetics: StudentCosmetics = {
      studentId: 'stu-1',
      ownedItems: [shopItemKey('frame', 'emerald')],
      equippedTheme: 'london',
      equippedFrame: 'emerald',
      equippedTitle: null,
      updatedAt: '2026-12-17T10:00:00Z',
    };

    expect(isItemOwned(shopItemKey('avatar', 'owl'), cosmetics, 'corgi')).toBe(true); // free
    expect(isItemOwned(shopItemKey('frame', 'emerald'), cosmetics, 'corgi')).toBe(true); // purchased
    expect(isItemOwned(shopItemKey('avatar', 'corgi'), cosmetics, 'corgi')).toBe(true); // grandfathered equipped avatar
    expect(isItemOwned(shopItemKey('theme', 'london'), cosmetics, 'corgi')).toBe(true); // grandfathered equipped theme
    expect(isItemOwned(shopItemKey('theme', 'galaxy'), cosmetics, 'corgi')).toBe(false);
    expect(isItemOwned(shopItemKey('title', 'verb_master'), cosmetics, 'corgi')).toBe(false);
  });
});
