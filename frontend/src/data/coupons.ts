/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coupon } from '../types';

export const SEED_COUPONS: Coupon[] = [
  {
    id: 'cp-1',
    code: 'HYPE50',
    description: 'Diskon 50% semua koleksi pakaian',
    discountType: 'percent',
    discountValue: 50,
    minPurchase: 0,
    maxDiscount: 500000,
    isActive: true,
    expiresAt: '2026-12-31',
    usageLimit: 1000,
    usedCount: 42,
  },
  {
    id: 'cp-2',
    code: 'FREEONGKIR',
    description: 'Gratis ongkir (override syarat min. belanja)',
    discountType: 'free_shipping',
    discountValue: 0,
    minPurchase: 0,
    isActive: true,
    expiresAt: '2026-12-31',
    usedCount: 18,
  },
  {
    id: 'cp-3',
    code: 'MEMBERNEW',
    description: 'Diskon 20% brand kurasi, min. belanja 300rb',
    discountType: 'percent',
    discountValue: 20,
    minPurchase: 300000,
    maxDiscount: 200000,
    isActive: true,
    expiresAt: '2026-09-30',
    usageLimit: 500,
    usedCount: 7,
  },
  {
    id: 'cp-4',
    code: 'FLAT50K',
    description: 'Potongan langsung Rp 50.000',
    discountType: 'fixed',
    discountValue: 50000,
    minPurchase: 250000,
    isActive: true,
    expiresAt: '2026-08-31',
    usedCount: 3,
  },
];
