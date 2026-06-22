/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface NavLink {
  id: string;
  label: string;
  view: string;
  description?: string;
}

export const SHOP_CATEGORIES: NavLink[] = [
  { id: 'all_catalog', label: 'Semua Produk', view: 'catalog', description: 'Jelajahi seluruh katalog' },
  { id: 'cat_tees', label: 'T-Shirts', view: 'catalog', description: 'Oversized & graphic tees' },
  { id: 'cat_hoodies', label: 'Hoodies & Crewneck', view: 'catalog', description: 'Layering essentials' },
  { id: 'cat_sneakers', label: 'Sneakers', view: 'catalog', description: 'Footwear drops' },
  { id: 'cat_headwear', label: 'Headwear', view: 'catalog', description: 'Caps & beanies' },
  { id: 'cat_accessories', label: 'Aksesoris', view: 'catalog', description: 'Bags & utility' },
];

export const SHOP_FEATURED: NavLink[] = [
  { id: 'new_arrivals', label: 'Baru Hadir', view: 'catalog', description: 'Rilisan terbaru minggu ini' },
  { id: 'flash_sale', label: 'Sale', view: 'catalog', description: 'Diskon terbatas waktu' },
  { id: 'brands', label: 'Brand', view: 'catalog', description: 'HYPEMERCH, Palace, Stüssy, Kith' },
  { id: 'compare', label: 'Bandingkan Produk', view: 'catalog', description: 'Comparator tool' },
  { id: 'api_products', label: 'Kurasi API', view: 'api_products', description: 'Fake Store API via Axios' },
];

export const ACCOUNT_LINKS: NavLink[] = [
  { id: 'dashboard', label: 'Dashboard', view: 'account' },
  { id: 'order_history', label: 'Pesanan Saya', view: 'account' },
  { id: 'wishlist', label: 'Wishlist', view: 'catalog' },
  { id: 'loyalty_rewards', label: 'Rewards', view: 'account' },
  { id: 'edit_profile', label: 'Profil', view: 'account' },
];

export const HELP_LINKS: NavLink[] = [
  { id: 'faq_catalog', label: 'Pusat Bantuan', view: 'support' },
  { id: 'helpbot', label: 'Live Chat', view: 'support' },
  { id: 'faq_shipping', label: 'Pengiriman', view: 'support' },
  { id: 'faq_returns', label: 'Retur & Tukar', view: 'support' },
  { id: 'about_us', label: 'Tentang Kami', view: 'support' },
];

export const PROMO_LINK: NavLink = {
  id: 'promo_hub',
  label: 'Kupon & Promo',
  view: 'catalog',
  description: 'Klaim kode HYPE50 & lainnya',
};
