/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export { SEED_PRODUCTS, PRODUCT_COUNT } from './data/products';
export { SEED_COUPONS } from './data/coupons';

export const COURIER_OPTIONS = [
  { id: 'jne', name: 'JNE Express', service: 'REG (Regular)', cost: 15000, etd: '2-3 Hari' },
  { id: 'jnt', name: 'J&T Express', service: 'EZ', cost: 12000, etd: '1-3 Hari' },
  { id: 'sicepat', name: 'Sicepat', service: 'SIUNTUNG', cost: 14000, etd: '2 Hari' },
  { id: 'gomedium', name: 'Instant Delivery', service: 'HypeSend (Sameday)', cost: 45000, etd: '3-6 Jam' }
];

export const PAYMENT_METHODS = [
  { id: 'gopay', name: 'GoPay / QRIS', help: 'Bayar instan pakai aplikasi e-wallet favoritmu.' },
  { id: 'va_bca', name: 'BCA Virtual Account', help: 'Pembayaran otomatis diverifikasi via transfer Bank BCA.' },
  { id: 'va_mandiri', name: 'Mandiri Virtual Account', help: 'Pembayaran otomatis diverifikasi via Mandiri Livin.' },
  { id: 'cc', name: 'Kartu Kredit / Debit', help: 'Mendukung Visa, Mastercard, dan JCB dengan 3D Secure.' }
];

export const FAQ_DATA = [
  {
    q: 'Apakah semua produk orisinal?',
    a: 'Ya! Semua produk brand kustom dikonsep, didesain, dan dibuat sendiri oleh produsen lokal terpilih kami, sedangkan produk brand kurasi seperti Palace, Stussy, Kith dijamin 100% Autentik original bergaransi uang kembali.'
  },
  {
    q: 'Berapa lama proses pengiriman?',
    a: 'Pesanan sebelum pukul 17:00 WIB dikirim di hari yang sama. Estimasi JNE/J&T reguler berkisar 1-3 hari kerja untuk wilayah Pulau Jawa, dan 2-5 hari untuk luar Jawa. Tersedia juga pengiriman instant sameday.'
  },
  {
    q: 'Bisa tukar ukuran jika tidak pas?',
    a: 'Tentu bisa! Pengembalian ukuran diperbolehkan dalam jangka waktu maksimal 3 hari sejak barang diterima, asalkan tag label masih terpasang utuh dan barang belum pernah dipakai/dicuci.'
  },
  {
    q: 'Bagaimana cara melacak pesanan saya?',
    a: 'Kamu bisa memantau status pesanan langsung dari tab "Akun Saya" di bagian "Riwayat Pesanan". Ketika pesanan diserahkan ke kurir, nomor resi otomatis tertera dan status terupdate menjadi "Shipped".'
  }
];
