/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Coupon } from '../types';

export interface CouponApplyResult {
  valid: boolean;
  message: string;
  discountAmount: number;
  freeShippingOverride: boolean;
  coupon?: Coupon;
}

export function normalizeCouponCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

export function validateAndApplyCoupon(
  code: string,
  subtotal: number,
  coupons: Coupon[]
): CouponApplyResult {
  const normalized = normalizeCouponCode(code);
  if (!normalized) {
    return { valid: false, message: 'Masukkan kode kupon.', discountAmount: 0, freeShippingOverride: false };
  }

  const coupon = coupons.find(c => normalizeCouponCode(c.code) === normalized);
  if (!coupon) {
    return { valid: false, message: 'Kode kupon tidak ditemukan.', discountAmount: 0, freeShippingOverride: false };
  }
  if (!coupon.isActive) {
    return { valid: false, message: 'Kupon tidak aktif.', discountAmount: 0, freeShippingOverride: false };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
    return { valid: false, message: 'Kupon sudah kedaluwarsa.', discountAmount: 0, freeShippingOverride: false };
  }
  if (coupon.usageLimit != null && coupon.usedCount >= coupon.usageLimit) {
    return { valid: false, message: 'Kuota penggunaan kupon habis.', discountAmount: 0, freeShippingOverride: false };
  }
  if (subtotal < coupon.minPurchase) {
    return {
      valid: false,
      message: `Minimal belanja Rp ${coupon.minPurchase.toLocaleString('id-ID')} untuk kupon ini.`,
      discountAmount: 0,
      freeShippingOverride: false,
    };
  }

  if (coupon.discountType === 'free_shipping') {
    return {
      valid: true,
      message: 'Kupon gratis ongkir berhasil diterapkan!',
      discountAmount: 0,
      freeShippingOverride: true,
      coupon,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percent') {
    discountAmount = Math.round(subtotal * (coupon.discountValue / 100));
    if (coupon.maxDiscount != null) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
  } else if (coupon.discountType === 'fixed') {
    discountAmount = Math.min(coupon.discountValue, subtotal);
  }

  return {
    valid: true,
    message: `Kupon diterapkan! Hemat Rp ${discountAmount.toLocaleString('id-ID')}.`,
    discountAmount,
    freeShippingOverride: false,
    coupon,
  };
}

export function getDiscountTypeLabel(type: Coupon['discountType']): string {
  if (type === 'percent') return 'Persentase (%)';
  if (type === 'fixed') return 'Nominal (Rp)';
  return 'Gratis Ongkir';
}
