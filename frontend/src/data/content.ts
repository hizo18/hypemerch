/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RewardTier {
  id: string;
  name: string;
  minPoints: number;
  color: string;
  perks: string[];
}

export interface ShippingZone {
  region: string;
  jne: string;
  jnt: string;
  sicepat: string;
  note?: string;
}

export const REWARD_TIERS: RewardTier[] = [
  {
    id: 'bronze',
    name: 'Bronze Hype',
    minPoints: 0,
    color: '#cd7f32',
    perks: ['Akses flash sale 15 menit lebih awal', 'Birthday voucher 10%', 'Newsletter eksklusif'],
  },
  {
    id: 'silver',
    name: 'Silver Flex',
    minPoints: 500,
    color: '#94a3b8',
    perks: ['Gratis ongkir min. belanja Rp 350.000', 'Early access drop baru', 'Prioritas live chat support', 'Poin 1.5× setiap transaksi'],
  },
  {
    id: 'gold',
    name: 'Gold Elite',
    minPoints: 1500,
    color: '#f59e0b',
    perks: ['Gratis ongkir tanpa minimum', 'Akses preorder limited drop', 'Kupon HYPE25 otomatis setiap bulan', 'Poin 2× + bonus ulang tahun 500 poin'],
  },
  {
    id: 'platinum',
    name: 'Platinum Crown',
    minPoints: 4000,
    color: '#a78bfa',
    perks: ['Personal stylist chat 1-on-1', 'Invite private sample sale', 'Garansi tukar ukuran 7 hari', 'Poin 3× + merchandise eksklusif tahunan'],
  },
];

export const REWARD_EARN_RULES = [
  { action: 'Belanja produk', points: '1 poin per Rp 1.000 belanja' },
  { action: 'Review produk (verified buyer)', points: '+50 poin / review' },
  { action: 'Referral teman terdaftar', points: '+200 poin / referral sukses' },
  { action: 'Complete profil 100%', points: '+100 poin (sekali)' },
  { action: 'Follow & konfirmasi newsletter', points: '+75 poin (sekali)' },
];

export const REWARD_REDEEM_ITEMS = [
  { title: 'Voucher Rp 25.000', cost: 250, code: 'PTS25K' },
  { title: 'Voucher Rp 75.000', cost: 700, code: 'PTS75K' },
  { title: 'Free Ongkir 1×', cost: 400, code: 'PTSFREE' },
  { title: 'Diskon 15% Max Rp 150K', cost: 900, code: 'PTS15OFF' },
  { title: 'Exclusive Sticker Pack', cost: 150, code: 'PTSSTICK' },
  { title: 'Early Drop Pass (1 drop)', cost: 1200, code: 'PTSDROP' },
];

export const SHIPPING_ZONES: ShippingZone[] = [
  { region: 'DIY & Jawa Tengah', jne: '1–2 hari', jnt: '1–2 hari', sicepat: '1–2 hari' },
  { region: 'Jawa Barat, Jakarta, Banten', jne: '1–3 hari', jnt: '1–2 hari', sicepat: '1–2 hari' },
  { region: 'Jawa Timur & Bali', jne: '2–3 hari', jnt: '2–3 hari', sicepat: '2 hari' },
  { region: 'Sumatera & Kalimantan', jne: '3–5 hari', jnt: '3–4 hari', sicepat: '3–4 hari', note: 'Estimasi hari kerja' },
  { region: 'Sulawesi, Papua, Maluku', jne: '4–7 hari', jnt: '4–6 hari', sicepat: '4–6 hari', note: 'Estimasi hari kerja' },
];

export const SHIPPING_POLICIES = [
  {
    title: 'Jam Pengiriman (Cut-off)',
    body: 'Pesanan yang dibayar sebelum pukul 17.00 WIB diproses di hari yang sama (Senin–Sabtu). Pesanan setelah cut-off atau di hari libur nasional diproses hari kerja berikutnya.',
  },
  {
    title: 'Gratis Ongkir',
    body: 'Gratis ongkir JNE/J&T reguler otomatis untuk total belanja minimal Rp 500.000 ke seluruh Indonesia. Member Silver ke atas mendapat syarat lebih rendah (lihat halaman Rewards).',
  },
  {
    title: 'HypeSend Sameday (Yogyakarta)',
    body: 'Layanan instant delivery khusus area Yogyakarta & Sekitar (radius 15 km dari hub Malioboro). Estimasi 3–6 jam setelah pembayaran dikonfirmasi. Biaya flat Rp 45.000.',
  },
  {
    title: 'Asuransi & Resi',
    body: 'Setiap paket dilengkapi nomor resi otomatis yang muncul di Riwayat Pesanan saat status berubah menjadi Shipped. Klaim kerusakan wajib disertai foto unboxing dalam 24 jam.',
  },
  {
    title: 'COD & Pick-up',
    body: 'COD tersedia untuk wilayah Yogyakarta kota via J&T. Pick-up di store Malioboro tersedia dengan konfirmasi WhatsApp H-1 (stok terbatas).',
  },
];

export const ABOUT_TIMELINE = [
  { year: '2022', title: 'Lahir di Yogyakarta', desc: 'HypeMerch dimulai sebagai studio desain kaos oversized oleh mahasiswa desain UGM.' },
  { year: '2023', title: 'First Drop 500 pcs', desc: 'Rilisan perdana Acid Wash sold out dalam 48 jam — memicu ekspansi ke kurasi brand internasional.' },
  { year: '2024', title: 'Kurasi Autentik', desc: 'Kerjasama resmi distribusi Palace, Stüssy, dan Kith dengan garansi keaslian 100% uang kembali.' },
  { year: '2025', title: 'Platform Digital', desc: 'Peluncuran e-commerce full-stack dengan loyalty rewards, live support, dan admin inventory real-time.' },
  { year: '2026', title: 'Shadow Collective', desc: 'Koleksi limited 150 pcs dengan teknologi sablon reflektif — flagship presentasi kampus ini.' },
];

export const ABOUT_STATS = [
  { label: 'Produk Aktif', value: '44+' },
  { label: 'Member Terdaftar', value: '2.400+' },
  { label: 'Rating Rata-rata', value: '4.8 ★' },
  { label: 'Kota Pengiriman', value: '514+' },
];

export const ABOUT_TEAM = [
  { name: 'Fahmi Hakam', role: 'Founder & CEO', bio: 'Mahasiswa Informatika — visioner di balik brand HypeMerch dan arsitektur platform.' },
  { name: 'Tim Desain', role: 'Creative Lab', bio: '5 desainer lokal Yogyakarta menggarap setiap rilisan HYPEMERCH custom.' },
  { name: 'Tim Operasional', role: 'Fulfillment', bio: 'Mengelola gudang, QC produk, dan partnership kurir nasional.' },
];

export const ABOUT_VALUES = [
  { icon: '💯', title: 'Autentik', desc: 'Produk kurasi bergaransi asli; produk house-made dengan standar QC ketat.' },
  { icon: '♻️', title: 'Terbatas', desc: 'Zero restock policy pada limited drop — eksklusivitas di atas volume.' },
  { icon: '🤝', title: 'Komunitas', desc: 'Membangun scene streetwear lokal yang inklusif dan kreatif.' },
];
