/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * Data wilayah Indonesia untuk kalkulasi ongkir (origin: Yogyakarta)
 */

export type ShippingZone = 1 | 2 | 3 | 4;

export interface Province {
  code: string;
  name: string;
  zone: ShippingZone;
}

export interface Regency {
  code: string;
  provinceCode: string;
  name: string;
}

export interface District {
  code: string;
  regencyCode: string;
  name: string;
}

/** Zona dari hub Yogyakarta: 1=dekat, 2=Jawa+Bali, 3=Sumatera/Kalimantan, 4=timur/papua */
export const PROVINCES: Province[] = [
  { code: '34', name: 'DI Yogyakarta', zone: 1 },
  { code: '33', name: 'Jawa Tengah', zone: 1 },
  { code: '32', name: 'Jawa Barat', zone: 2 },
  { code: '31', name: 'DKI Jakarta', zone: 2 },
  { code: '36', name: 'Banten', zone: 2 },
  { code: '35', name: 'Jawa Timur', zone: 2 },
  { code: '51', name: 'Bali', zone: 2 },
  { code: '11', name: 'Aceh', zone: 3 },
  { code: '12', name: 'Sumatera Utara', zone: 3 },
  { code: '13', name: 'Sumatera Barat', zone: 3 },
  { code: '14', name: 'Riau', zone: 3 },
  { code: '15', name: 'Jambi', zone: 3 },
  { code: '16', name: 'Sumatera Selatan', zone: 3 },
  { code: '17', name: 'Bengkulu', zone: 3 },
  { code: '18', name: 'Lampung', zone: 3 },
  { code: '19', name: 'Kepulauan Bangka Belitung', zone: 3 },
  { code: '21', name: 'Kepulauan Riau', zone: 3 },
  { code: '61', name: 'Kalimantan Barat', zone: 3 },
  { code: '62', name: 'Kalimantan Tengah', zone: 3 },
  { code: '63', name: 'Kalimantan Selatan', zone: 3 },
  { code: '64', name: 'Kalimantan Timur', zone: 3 },
  { code: '65', name: 'Kalimantan Utara', zone: 3 },
  { code: '52', name: 'Nusa Tenggara Barat', zone: 4 },
  { code: '53', name: 'Nusa Tenggara Timur', zone: 4 },
  { code: '91', name: 'Papua', zone: 4 },
  { code: '92', name: 'Papua Barat', zone: 4 },
  { code: '73', name: 'Sulawesi Selatan', zone: 4 },
  { code: '74', name: 'Sulawesi Tenggara', zone: 4 },
  { code: '72', name: 'Sulawesi Tengah', zone: 4 },
  { code: '71', name: 'Sulawesi Utara', zone: 4 },
  { code: '76', name: 'Sulawesi Barat', zone: 4 },
  { code: '81', name: 'Maluku', zone: 4 },
  { code: '82', name: 'Maluku Utara', zone: 4 },
];

export const REGENCIES: Regency[] = [
  { code: '3404', provinceCode: '34', name: 'Kota Yogyakarta' },
  { code: '3402', provinceCode: '34', name: 'Kab. Sleman' },
  { code: '3403', provinceCode: '34', name: 'Kab. Bantul' },
  { code: '3401', provinceCode: '34', name: 'Kab. Kulon Progo' },
  { code: '3405', provinceCode: '34', name: 'Kab. Gunungkidul' },
  { code: '3374', provinceCode: '33', name: 'Kota Semarang' },
  { code: '3372', provinceCode: '33', name: 'Kota Surakarta' },
  { code: '3303', provinceCode: '33', name: 'Kab. Magelang' },
  { code: '3171', provinceCode: '31', name: 'Kota Jakarta Pusat' },
  { code: '3173', provinceCode: '31', name: 'Kota Jakarta Barat' },
  { code: '3174', provinceCode: '31', name: 'Kota Jakarta Selatan' },
  { code: '3175', provinceCode: '31', name: 'Kota Jakarta Timur' },
  { code: '3172', provinceCode: '31', name: 'Kota Jakarta Utara' },
  { code: '3273', provinceCode: '32', name: 'Kota Bandung' },
  { code: '3275', provinceCode: '32', name: 'Kota Bekasi' },
  { code: '3276', provinceCode: '32', name: 'Kota Depok' },
  { code: '3578', provinceCode: '35', name: 'Kota Surabaya' },
  { code: '3579', provinceCode: '35', name: 'Kota Malang' },
  { code: '5171', provinceCode: '51', name: 'Kota Denpasar' },
  { code: '3671', provinceCode: '36', name: 'Kota Tangerang' },
  { code: '1671', provinceCode: '16', name: 'Kota Palembang' },
  { code: '1275', provinceCode: '12', name: 'Kota Medan' },
  { code: '7371', provinceCode: '73', name: 'Kota Makassar' },
  { code: '6471', provinceCode: '64', name: 'Kota Balikpapan' },
  { code: '6472', provinceCode: '64', name: 'Kota Samarinda' },
];

export const DISTRICTS: District[] = [
  { code: '340407', regencyCode: '3404', name: 'Gedongtengen' },
  { code: '340408', regencyCode: '3404', name: 'Jetis' },
  { code: '340409', regencyCode: '3404', name: 'Danurejan' },
  { code: '340410', regencyCode: '3404', name: 'Mergangsan' },
  { code: '340411', regencyCode: '3404', name: 'Umbulharjo' },
  { code: '340412', regencyCode: '3404', name: 'Kraton' },
  { code: '340201', regencyCode: '3402', name: 'Depok' },
  { code: '340202', regencyCode: '3402', name: 'Mlati' },
  { code: '340203', regencyCode: '3402', name: 'Ngaglik' },
  { code: '317101', regencyCode: '3171', name: 'Gambir' },
  { code: '317102', regencyCode: '3171', name: 'Tanah Abang' },
  { code: '317103', regencyCode: '3171', name: 'Menteng' },
  { code: '317401', regencyCode: '3174', name: 'Kebayoran Baru' },
  { code: '317402', regencyCode: '3174', name: 'Cilandak' },
  { code: '317403', regencyCode: '3174', name: 'Pasar Minggu' },
  { code: '327301', regencyCode: '3273', name: 'Bandung Wetan' },
  { code: '327302', regencyCode: '3273', name: 'Coblong' },
  { code: '327303', regencyCode: '3273', name: 'Cicendo' },
  { code: '357801', regencyCode: '3578', name: 'Genteng' },
  { code: '357802', regencyCode: '3578', name: 'Sukolilo' },
  { code: '357803', regencyCode: '3578', name: 'Tegalsari' },
  { code: '517101', regencyCode: '5171', name: 'Denpasar Selatan' },
  { code: '517102', regencyCode: '5171', name: 'Denpasar Timur' },
];

export function getProvince(code: string) {
  return PROVINCES.find(p => p.code === code);
}

export function getRegenciesByProvince(provinceCode: string) {
  return REGENCIES.filter(r => r.provinceCode === provinceCode);
}

export function getDistrictsByRegency(regencyCode: string) {
  return DISTRICTS.filter(d => d.regencyCode === regencyCode);
}

export function validatePostalCode(code: string, provinceCode: string): boolean {
  if (!/^\d{5}$/.test(code)) return false;
  const prefix = code.slice(0, 2);
  const provincePrefixMap: Record<string, string[]> = {
    '34': ['55'],
    '33': ['50', '51', '52', '53', '54', '55', '56', '57', '58', '59'],
    '31': ['10', '11', '12', '13', '14'],
    '32': ['40', '41', '42', '43', '44', '45', '46'],
    '35': ['60', '61', '62', '63', '64', '65', '66', '67', '68', '69'],
    '36': ['15', '16'],
    '51': ['80', '81', '82'],
  };
  const allowed = provincePrefixMap[provinceCode];
  if (!allowed) return true;
  return allowed.some(p => code.startsWith(p));
}
