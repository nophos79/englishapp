import { describe, expect, it } from 'vitest';
import {
  ALL_AVATARS,
  AVATAR_FRAMES,
  computeSpentCoins,
  getShopItemPrice,
  getShopRarity,
  isItemOwned,
  shopItemKey,
  STUDENT_THEMES,
  STUDENT_TITLES,
} from '../../src/components/ui/Avatars';
import type { StudentCosmetics } from '../../src/domain/types';

describe('shopCatalog', () => {
  it('contains expanded counts for avatars, themes, frames, and titles', () => {
    expect(ALL_AVATARS).toHaveLength(30);
    expect(STUDENT_THEMES).toHaveLength(12);
    expect(AVATAR_FRAMES).toHaveLength(12);
    expect(STUDENT_TITLES).toHaveLength(16);
  });

  it('computes spent coins without double counting duplicates', () => {
    const spent = computeSpentCoins([
      shopItemKey('avatar', 'corgi'), // 120
      shopItemKey('theme', 'london'), // 280
      shopItemKey('avatar', 'corgi'), // duplicate ignored
      shopItemKey('frame', 'gold'), // 650
      shopItemKey('title', 'verb_master'), // 1100
    ]);
    expect(spent).toBe(120 + 280 + 650 + 1100);
    expect(getShopItemPrice(shopItemKey('avatar', 'owl'))).toBe(0);
    expect(getShopItemPrice(shopItemKey('theme', 'galaxy'))).toBe(3200);
    expect(getShopItemPrice(shopItemKey('title', 'grand_master'))).toBe(4500);
  });

  it('assigns rarity tiers cleanly by price', () => {
    expect(getShopRarity(0).id).toBe('free');
    expect(getShopRarity(120).id).toBe('common');
    expect(getShopRarity(650).id).toBe('rare');
    expect(getShopRarity(1500).id).toBe('epic');
    expect(getShopRarity(3800).id).toBe('legendary');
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
