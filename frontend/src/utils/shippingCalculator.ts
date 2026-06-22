/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Simulasi tarif ongkir nasional dari hub Yogyakarta (standar reguler kurir Indonesia)
 */

import { CartItem } from '../types';
import { getProvince, ShippingZone, validatePostalCode } from '../data/regions';

export interface CourierDefinition {
  id: string;
  name: string;
  service: string;
}

export const COURIER_DEFINITIONS: CourierDefinition[] = [
  { id: 'jne', name: 'JNE Express', service: 'REG (Regular)' },
  { id: 'jnt', name: 'J&T Express', service: 'EZ (Reguler)' },
  { id: 'sicepat', name: 'Sicepat', service: 'SIUNTUNG' },
  { id: 'gomedium', name: 'HypeSend', service: 'Instant (Sameday)' },
];

/** Berat estimasi per item (kg) */
const CATEGORY_WEIGHT_KG: Record<string, number> = {
  tees: 0.35,
  hoodies: 0.65,
  sneakers: 0.95,
  headwear: 0.18,
  accessories: 0.45,
};

const ZONE_BASE: Record<ShippingZone, number> = {
  1: 12000,
  2: 18000,
  3: 28000,
  4: 42000,
};

const ZONE_PER_KG: Record<ShippingZone, number> = {
  1: 6500,
  2: 9000,
  3: 14000,
  4: 22000,
};

const COURIER_MULTIPLIER: Record<string, number> = {
  jne: 1.0,
  jnt: 0.88,
  sicepat: 0.92,
  gomedium: 2.8,
};

const ZONE_ETD: Record<ShippingZone, Record<string, string>> = {
  1: { jne: '1–2 hari', jnt: '1–2 hari', sicepat: '1–2 hari', gomedium: '3–6 jam' },
  2: { jne: '2–3 hari', jnt: '1–3 hari', sicepat: '2–3 hari', gomedium: 'Tidak tersedia' },
  3: { jne: '3–5 hari', jnt: '3–4 hari', sicepat: '3–4 hari', gomedium: 'Tidak tersedia' },
  4: { jne: '5–8 hari', jnt: '4–7 hari', sicepat: '5–7 hari', gomedium: 'Tidak tersedia' },
};

export function calculateCartWeightKg(cart: CartItem[]): number {
  const raw = cart.reduce(
    (acc, item) => acc + (CATEGORY_WEIGHT_KG[item.product.category] ?? 0.4) * item.quantity,
    0
  );
  return Math.max(1, Math.ceil(raw * 10) / 10);
}

export function getShippingZone(provinceCode: string, postalCode: string): ShippingZone | null {
  if (!provinceCode) return null;
  const province = getProvince(provinceCode);
  if (!province) return null;
  let zone = province.zone;
  if (postalCode.length === 5) {
    const p = parseInt(postalCode.slice(0, 2), 10);
    if (p >= 90) zone = 4;
    else if (p >= 80 && p < 90 && zone < 3) zone = 3;
  }
  return zone;
}

export function isCourierAvailable(courierId: string, provinceCode: string): boolean {
  if (courierId !== 'gomedium') return true;
  return provinceCode === '34' || provinceCode === '33';
}

export interface CalculatedCourierRate {
  id: string;
  name: string;
  service: string;
  cost: number;
  etd: string;
  available: boolean;
}

export function calculateCourierRates(
  cart: CartItem[],
  provinceCode: string,
  postalCode: string
): CalculatedCourierRate[] | null {
  const zone = getShippingZone(provinceCode, postalCode);
  if (!zone) return null;

  const weightKg = calculateCartWeightKg(cart);
  const chargeableKg = Math.max(1, Math.ceil(weightKg));

  return COURIER_DEFINITIONS.map(c => {
    const available = isCourierAvailable(c.id, provinceCode);
    const base = ZONE_BASE[zone] + ZONE_PER_KG[zone] * (chargeableKg - 1);
    const cost = Math.round(base * COURIER_MULTIPLIER[c.id]);
    const etd = ZONE_ETD[zone][c.id] ?? '—';

    return {
      id: c.id,
      name: c.name,
      service: c.service,
      cost: available ? cost : 0,
      etd,
      available,
    };
  });
}

export function formatFullAddress(parts: {
  street: string;
  districtLabel: string;
  regencyName: string;
  provinceName: string;
  postalCode: string;
}): string {
  return `${parts.street.trim()}, Kec. ${parts.districtLabel}, ${parts.regencyName}, ${parts.provinceName} ${parts.postalCode}`;
}

export function isAddressComplete(
  provinceCode: string,
  regencyCode: string,
  districtLabel: string,
  postalCode: string,
  street: string
): boolean {
  return !!(
    provinceCode &&
    regencyCode &&
    districtLabel.trim() &&
    /^\d{5}$/.test(postalCode) &&
    street.trim().length >= 10 &&
    validatePostalCode(postalCode, provinceCode)
  );
}
