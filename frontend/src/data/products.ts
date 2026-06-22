/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Katalog produk — ganti gambar di public/images/products/{slug}.jpg
 */

import { Product, ProductReview } from '../types';

const img = (slug: string) => `/images/products/${slug}.jpg`;

const R = (items: Omit<ProductReview, 'id'>[], startId = 1): ProductReview[] =>
  items.map((r, i) => ({ ...r, id: startId + i }));

export const SEED_PRODUCTS: Product[] = [
  // ── T-SHIRTS ──────────────────────────────────────────────
  {
    id: 1, brand: 'HYPEMERCH', name: 'Onyx Oversized Tee', model: 'HM-TEE-001', productType: 'Oversized T-Shirt',
    price: 259000, badge: 'new', category: 'tees', color: '#1a1a1a', icon: '👕',
    imageUrl: img('onyx-oversized-tee'), material: 'Cotton 230gsm', fit: 'Box Oversized',
    description: 'Kaus oversized premium 230gsm, potongan boxy fit dengan drape sempurna. Sablon timbul grafis minimalis tahan lama.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 25,
    reviews: R([
      { author: 'Fahmi H.', rating: 5, text: 'Bahan tebal mantap, cuttingannya pas banget oversized!', date: '2026-05-18' },
      { author: 'Sultan A.', rating: 4, text: 'Keren abis, kainnya dingin dan nyaman dipakai harian.', date: '2026-05-19' },
    ]),
  },
  {
    id: 5, brand: 'HYPEMERCH', name: 'Shadow Graphic Tee', model: 'HM-TEE-002', productType: 'Graphic T-Shirt',
    price: 229000, oldPrice: 299000, badge: 'sale', category: 'tees', color: '#0a0a1a', icon: '👕',
    imageUrl: img('shadow-graphic-tee'), material: 'Combed Cotton 24s', fit: 'Regular Oversized',
    description: 'Grafis bayangan terdistorsi di punggung dengan sablon discharge premium yang menyatu dengan kain.',
    sizes: ['S', 'M', 'L'], stock: 30, reviews: [],
  },
  {
    id: 6, brand: 'KITH', name: 'Classic Box Logo Tee', model: 'KT-TEE-101', productType: 'Box Logo T-Shirt',
    price: 380000, badge: 'hot', category: 'tees', color: '#0d1a0d', icon: '👕',
    imageUrl: img('kith-box-logo-tee'), material: 'Premium Cotton', fit: 'Relaxed Boxy',
    description: 'Box logo Kith bersulam presisi, katun solid super lembut anti-melar setelah cuci berulang.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 8,
    reviews: R([{ author: 'Budi H.', rating: 5, text: 'Bordirannya rapi, jahitannya mantap.', date: '2026-05-10' }]),
  },
  {
    id: 10, brand: 'HYPEMERCH', name: 'Neon Pulse Acid Tee', model: 'HM-TEE-003', productType: 'Acid Wash T-Shirt',
    price: 289000, badge: 'new', category: 'tees', color: '#2d1b4e', icon: '👕',
    imageUrl: img('neon-pulse-acid-tee'), material: 'Garment Dyed Cotton', fit: 'Oversized Drop Shoulder',
    description: 'Acid wash unik per potong dengan aksen neon pulse di dada. Setiap piece memiliki pattern berbeda.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 20,
    reviews: R([{ author: 'Nadia R.', rating: 5, text: 'Warnanya unik banget, beda dari yang lain!', date: '2026-05-14' }]),
  },
  {
    id: 11, brand: 'STÜSSY', name: 'International Stussy Tee', model: 'ST-TEE-220', productType: 'Logo T-Shirt',
    price: 420000, badge: 'hot', category: 'tees', color: '#1a1a1a', icon: '👕',
    imageUrl: img('stussy-international-tee'), material: 'Ring Spun Cotton', fit: 'Classic Fit',
    description: 'Logo International Stüssy ikonik di dada, bahan ring spun lembut dengan finish premium.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 14,
    reviews: R([{ author: 'Gilang P.', rating: 5, text: 'Original feel, bahan adem.', date: '2026-05-16' }]),
  },
  {
    id: 12, brand: 'PALACE', name: 'P-Logo Staple Tee White', model: 'PL-TEE-050', productType: 'Logo T-Shirt',
    price: 395000, oldPrice: 480000, badge: 'sale', category: 'tees', color: '#f5f5f5', icon: '👕',
    imageUrl: img('palace-plogo-tee'), material: 'Heavyweight Cotton', fit: 'Regular',
    description: 'Tee staple Palace dengan logo P besar di dada, cotton berat yang tidak mudah kerut.',
    sizes: ['M', 'L', 'XL'], stock: 11, reviews: [],
  },
  {
    id: 13, brand: 'HYPEMERCH', name: 'Concrete Wash Vintage Tee', model: 'HM-TEE-004', productType: 'Vintage Wash T-Shirt',
    price: 249000, badge: 'new', category: 'tees', color: '#6b7280', icon: '👕',
    imageUrl: img('concrete-wash-vintage-tee'), material: 'Enzyme Washed Cotton', fit: 'Relaxed Oversized',
    description: 'Efek vintage wash abu concrete dengan handfeel super soft, cocok untuk layering.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 32,
    reviews: R([{ author: 'Ayu L.', rating: 4, text: 'Soft banget, warnanya natural.', date: '2026-05-20' }]),
  },
  {
    id: 14, brand: 'HYPEMERCH', name: 'Riot Skull Backprint Tee', model: 'HM-TEE-005', productType: 'Backprint T-Shirt',
    price: 275000, badge: 'hot', category: 'tees', color: '#111827', icon: '👕',
    imageUrl: img('riot-skull-backprint-tee'), material: 'Cotton 220gsm', fit: 'Box Oversized',
    description: 'Backprint skull art full-width di punggung, sablon plastisol tebal dengan detail tajam.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 19, reviews: [],
  },
  {
    id: 15, brand: 'KITH', name: 'Monogram Script Tee Navy', model: 'KT-TEE-102', productType: 'Monogram T-Shirt',
    price: 410000, category: 'tees', color: '#1e3a5f', icon: '👕',
    imageUrl: img('kith-monogram-tee'), material: 'Pima Cotton Blend', fit: 'Slim Relaxed',
    description: 'Monogram script Kith di dada kiri, navy deep tone dengan jahitan double needle.',
    sizes: ['S', 'M', 'L'], stock: 9, reviews: [],
  },
  {
    id: 16, brand: 'HYPEMERCH', name: 'Sunfade Gradient Tee', model: 'HM-TEE-006', productType: 'Gradient T-Shirt',
    price: 265000, badge: 'new', category: 'tees', color: '#f97316', icon: '👕',
    imageUrl: img('sunfade-gradient-tee'), material: 'Reactive Dyed Cotton', fit: 'Oversized',
    description: 'Gradasi orange-to-cream di bagian bawah body, efek sunset fade yang eye-catching.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 22, reviews: [],
  },
  {
    id: 17, brand: 'PALACE', name: 'Tri-Ferg Logo Tee Grey', model: 'PL-TEE-051', productType: 'Logo T-Shirt',
    price: 365000, category: 'tees', color: '#9ca3af', icon: '👕',
    imageUrl: img('palace-triferg-tee-grey'), material: 'Cotton Jersey', fit: 'Regular',
    description: 'Tri-Ferg kecil di dada, grey marl premium untuk daily rotation.',
    sizes: ['M', 'L', 'XL'], stock: 16, reviews: [],
  },
  {
    id: 18, brand: 'HYPEMERCH', name: 'Blank Essential Heavy Tee', model: 'HM-TEE-007', productType: 'Essential Blank Tee',
    price: 199000, badge: 'sale', category: 'tees', color: '#000000', icon: '👕',
    imageUrl: img('blank-essential-heavy-tee'), material: 'Cotton 280gsm', fit: 'Box Oversized',
    description: 'Blank tee super heavy tanpa branding — canvas sempurna untuk custom atau layering minimal.',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'], stock: 45, reviews: [],
  },

  // ── HOODIES & SWEATSHIRTS ──────────────────────────────────
  {
    id: 2, brand: 'PALACE', name: 'Tri-Ferg Hoodie Black', model: 'PL-HDY-001', productType: 'Pullover Hoodie',
    price: 850000, oldPrice: 1100000, badge: 'sale', category: 'hoodies', color: '#0d0d1a', icon: '🧥',
    imageUrl: img('palace-tri-ferg-hoodie'), material: 'French Terry Cotton', fit: 'Relaxed',
    description: 'Hoodie ikonik Palace dengan Tri-Ferg bertekstur tebal di punggung, katun terry premium.',
    sizes: ['M', 'L', 'XL'], stock: 12,
    reviews: R([{ author: 'Kiki R.', rating: 5, text: 'Original quality! Logo tajam, bahan mantul.', date: '2026-05-20' }]),
  },
  {
    id: 3, brand: 'HYPEMERCH', name: 'Acid Wash Crewneck', model: 'HM-CRW-001', productType: 'Crewneck Sweatshirt',
    price: 450000, badge: 'hot', category: 'hoodies', color: '#1a0d0d', icon: '🧥',
    imageUrl: img('acid-wash-crewneck'), material: 'Fleece Back Cotton', fit: 'Relaxed Boxy',
    description: 'Acid wash charcoal kemerahan unik per potong, sempurna untuk gaya grunge modern.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 18,
    reviews: R([
      { author: 'Dian K.', rating: 5, text: 'Warnanya estetik banget!', date: '2026-05-15' },
      { author: 'Reza P.', rating: 3, text: 'Sedikit lebih gelap dari foto, bahan oke.', date: '2026-05-17' },
    ]),
  },
  {
    id: 19, brand: 'HYPEMERCH', name: 'Urban Puff Zip Hoodie', model: 'HM-HDY-002', productType: 'Zip-Up Hoodie',
    price: 580000, badge: 'new', category: 'hoodies', color: '#1f2937', icon: '🧥',
    imageUrl: img('urban-puff-zip-hoodie'), material: 'Brushed Fleece', fit: 'Oversized',
    description: 'Zip hoodie dengan lining brushed fleece, rib cuff tebal, dan logo rubber patch.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 15, reviews: [],
  },
  {
    id: 20, brand: 'STÜSSY', name: 'Stock Logo Hoodie Heather', model: 'ST-HDY-110', productType: 'Pullover Hoodie',
    price: 720000, badge: 'hot', category: 'hoodies', color: '#6b7280', icon: '🧥',
    imageUrl: img('stussy-stock-hoodie'), material: 'Cotton/Poly Blend', fit: 'Relaxed',
    description: 'Stock logo Stüssy di dada, heather grey classic dengan kangaroo pocket besar.',
    sizes: ['M', 'L', 'XL'], stock: 10, reviews: [],
  },
  {
    id: 21, brand: 'KITH', name: 'Varsity Block Hoodie', model: 'KT-HDY-201', productType: 'Colorblock Hoodie',
    price: 890000, category: 'hoodies', color: '#1e40af', icon: '🧥',
    imageUrl: img('kith-varsity-hoodie'), material: 'Premium Fleece', fit: 'Boxy',
    description: 'Colorblock navy-cream dengan typography varsity, detail rib contrast premium.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 7, reviews: [],
  },
  {
    id: 22, brand: 'HYPEMERCH', name: 'Frost Core Half-Zip', model: 'HM-HDY-003', productType: 'Half-Zip Sweatshirt',
    price: 495000, badge: 'new', category: 'hoodies', color: '#e5e7eb', icon: '🧥',
    imageUrl: img('frost-core-halfzip'), material: 'Loopback Cotton', fit: 'Relaxed',
    description: 'Half-zip mock neck dengan fabric loopback, cocok untuk transisi cuaca dingin.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 13, reviews: [],
  },
  {
    id: 23, brand: 'PALACE', name: 'Ultimo Hoodie Orange', model: 'PL-HDY-002', productType: 'Pullover Hoodie',
    price: 920000, oldPrice: 1150000, badge: 'sale', category: 'hoodies', color: '#ea580c', icon: '🧥',
    imageUrl: img('palace-ultimo-hoodie'), material: 'Heavyweight Fleece', fit: 'Regular',
    description: 'Ultimo graphic di punggung, orange vibran signature Palace skate aesthetic.',
    sizes: ['M', 'L', 'XL'], stock: 6, reviews: [],
  },
  {
    id: 24, brand: 'HYPEMERCH', name: 'Shadow Collective Hoodie', model: 'HM-HDY-004', productType: 'Limited Drop Hoodie',
    price: 550000, badge: 'hot', category: 'hoodies', color: '#0f0f0f', icon: '🧥',
    imageUrl: img('shadow-collective-hoodie'), material: 'French Terry 320gsm', fit: 'Oversized Box',
    description: 'Preorder koleksi Shadow Collective — sablon reflektif UV-reactive, batch terbatas 150 pcs.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 5, reviews: [],
  },

  // ── HEADWEAR ──────────────────────────────────────────────
  {
    id: 4, brand: 'STÜSSY', name: 'Stock Logo Cap Tan', model: 'ST-CAP-001', productType: '6-Panel Baseball Cap',
    price: 320000, badge: 'new', category: 'headwear', color: '#1a150a', icon: '🧢',
    imageUrl: img('stussy-stock-cap-tan'), material: 'Cotton Twill', fit: 'Adjustable Strap',
    description: '6-panel twill dengan bordir logo klasik dan gesper logam adjustable.',
    sizes: ['One Size'], stock: 15,
    reviews: R([{ author: 'Andika P.', rating: 5, text: 'Bentuk topi tegak, pas di kepala.', date: '2026-05-21' }]),
  },
  {
    id: 25, brand: 'HYPEMERCH', name: 'Curve Brim Dad Hat Black', model: 'HM-CAP-001', productType: 'Dad Hat',
    price: 185000, badge: 'new', category: 'headwear', color: '#000000', icon: '🧢',
    imageUrl: img('curve-brim-dad-hat'), material: 'Washed Cotton', fit: 'Unstructured',
    description: 'Dad hat unstructured dengan curve brim lembut dan logo woven kecil di samping.',
    sizes: ['One Size'], stock: 28, reviews: [],
  },
  {
    id: 26, brand: 'PALACE', name: 'P Cap Corduroy Navy', model: 'PL-CAP-010', productType: 'Corduroy Cap',
    price: 385000, category: 'headwear', color: '#1e3a8a', icon: '🧢',
    imageUrl: img('palace-p-cap-corduroy'), material: 'Corduroy Cotton', fit: 'Snapback',
    description: 'Corduroy navy dengan P logo 3D embroidery, snapback adjustable.',
    sizes: ['One Size'], stock: 12, reviews: [],
  },
  {
    id: 27, brand: 'HYPEMERCH', name: 'Reflective Runner Cap', model: 'HM-CAP-002', productType: 'Performance Cap',
    price: 215000, badge: 'hot', category: 'headwear', color: '#374151', icon: '🧢',
    imageUrl: img('reflective-runner-cap'), material: 'Nylon Ripstop', fit: 'Velcro Strap',
    description: 'Panel reflective 3M untuk visibility malam, breathable mesh back panel.',
    sizes: ['One Size'], stock: 20, reviews: [],
  },
  {
    id: 28, brand: 'KITH', name: 'Classic Logo Beanie', model: 'KT-BEN-001', productType: 'Knit Beanie',
    price: 295000, category: 'headwear', color: '#1f2937', icon: '🧢',
    imageUrl: img('kith-logo-beanie'), material: 'Acrylic Knit', fit: 'One Size Stretch',
    description: 'Beanie knit tebal dengan logo patch woven, cocok untuk winter street look.',
    sizes: ['One Size'], stock: 18, reviews: [],
  },
  {
    id: 29, brand: 'HYPEMERCH', name: 'Bucket Hat Acid Camo', model: 'HM-CAP-003', productType: 'Bucket Hat',
    price: 175000, badge: 'sale', category: 'headwear', color: '#4d7c0f', icon: '🧢',
    imageUrl: img('bucket-hat-acid-camo'), material: 'Cotton Canvas', fit: 'Size M/L',
    description: 'Bucket hat acid camo green dengan ringan dan lipatan packable.',
    sizes: ['M', 'L'], stock: 24, reviews: [],
  },

  // ── SNEAKERS ──────────────────────────────────────────────
  {
    id: 9, brand: 'HYPEMERCH', name: 'Air Hype Retro Sneakers', model: 'HM-SNK-001', productType: 'Low-Top Sneaker',
    price: 1450000, badge: 'hot', category: 'sneakers', color: '#2c003e', icon: '👟',
    imageUrl: img('air-hype-retro-sneakers'), material: 'Nubuck & Mesh', fit: 'True to Size',
    description: 'Siluet retro 80-an dengan panel nubuck premium, midsole empuk, outsole kustom grip.',
    sizes: ['40', '41', '42', '43', '44'], stock: 6,
    reviews: R([{ author: 'Yoga W.', rating: 5, text: 'Ternyaman! Empuk banget dipakai harian.', date: '2026-05-20' }]),
  },
  {
    id: 30, brand: 'HYPEMERCH', name: 'Street Glide Runner V2', model: 'HM-SNK-002', productType: 'Running Sneaker',
    price: 980000, badge: 'new', category: 'sneakers', color: '#f8fafc', icon: '👟',
    imageUrl: img('street-glide-runner-v2'), material: 'Engineered Mesh', fit: 'True to Size',
    description: 'Runner ringan dengan foam midsole responsif dan upper mesh breathable all-day.',
    sizes: ['39', '40', '41', '42', '43', '44'], stock: 14, reviews: [],
  },
  {
    id: 31, brand: 'HYPEMERCH', name: 'Chunk Platform Sneaker', model: 'HM-SNK-003', productType: 'Platform Sneaker',
    price: 1120000, badge: 'hot', category: 'sneakers', color: '#1a1a1a', icon: '👟',
    imageUrl: img('chunk-platform-sneaker'), material: 'Leather Synthetic', fit: 'Runs Half Size Up',
    description: 'Platform sole 4cm dengan upper chunky, statement piece untuk street fit.',
    sizes: ['38', '39', '40', '41', '42', '43'], stock: 9, reviews: [],
  },
  {
    id: 32, brand: 'HYPEMERCH', name: 'Court Classic Low White', model: 'HM-SNK-004', productType: 'Court Sneaker',
    price: 750000, category: 'sneakers', color: '#ffffff', icon: '👟',
    imageUrl: img('court-classic-low-white'), material: 'Full Grain Leather', fit: 'True to Size',
    description: 'Court sneaker all-white leather clean, versatile untuk smart-street look.',
    sizes: ['39', '40', '41', '42', '43', '44'], stock: 18, reviews: [],
  },
  {
    id: 33, brand: 'HYPEMERCH', name: 'Trail Grip High-Top', model: 'HM-SNK-005', productType: 'High-Top Sneaker',
    price: 1280000, oldPrice: 1550000, badge: 'sale', category: 'sneakers', color: '#78350f', icon: '👟',
    imageUrl: img('trail-grip-high-top'), material: 'Suede & Ripstop', fit: 'True to Size',
    description: 'High-top trail-inspired dengan outsole lug grip dan ankle padding extra.',
    sizes: ['40', '41', '42', '43', '44'], stock: 7, reviews: [],
  },
  {
    id: 34, brand: 'HYPEMERCH', name: 'Mono Sock Slip-On', model: 'HM-SNK-006', productType: 'Slip-On Sneaker',
    price: 520000, badge: 'new', category: 'sneakers', color: '#374151', icon: '👟',
    imageUrl: img('mono-sock-slip-on'), material: 'Knit Upper', fit: 'Snug Fit',
    description: 'Slip-on knit seperti sock sneaker, ultra ringan untuk commute harian.',
    sizes: ['39', '40', '41', '42', '43'], stock: 16, reviews: [],
  },
  {
    id: 35, brand: 'HYPEMERCH', name: 'Carbon Edge Pro', model: 'HM-SNK-007', productType: 'Performance Sneaker',
    price: 1650000, badge: 'hot', category: 'sneakers', color: '#0ea5e9', icon: '👟',
    imageUrl: img('carbon-edge-pro'), material: 'Carbon Plate + Flyknit', fit: 'Performance Fit',
    description: 'Plate carbon untuk respons sprint, upper flyknit lockdown untuk performa maksimal.',
    sizes: ['40', '41', '42', '43', '44'], stock: 4, reviews: [],
  },
  {
    id: 36, brand: 'HYPEMERCH', name: 'Vintage Suede Retro', model: 'HM-SNK-008', productType: 'Retro Sneaker',
    price: 890000, category: 'sneakers', color: '#92400e', icon: '👟',
    imageUrl: img('vintage-suede-retro'), material: 'Suede Premium', fit: 'True to Size',
    description: 'Suede earth tone dengan gum sole klasik, vintage aesthetic tahun 90-an.',
    sizes: ['39', '40', '41', '42', '43'], stock: 11, reviews: [],
  },

  // ── ACCESSORIES & BOTTOMS ─────────────────────────────────
  {
    id: 7, brand: 'HYPEMERCH', name: 'Utility Crossbody Bag', model: 'HM-BAG-001', productType: 'Crossbody Bag',
    price: 520000, badge: 'new', category: 'accessories', color: '#1a1208', icon: '🎒',
    imageUrl: img('utility-crossbody-bag'), material: 'Cordura Nylon', fit: 'Adjustable Strap',
    description: 'Nilon Cordura tahan air, ritsleting YKK, saku modular dan klip gesper matte black.',
    sizes: ['One Size'], stock: 14,
    reviews: R([{ author: 'Rian S.', rating: 4, text: 'Ringkas tapi muat banyak, slot kartu praktis.', date: '2026-05-12' }]),
  },
  {
    id: 8, brand: 'AMBUSH', name: 'Multi-Pocket Cargo Pants', model: 'AB-PNT-001', productType: 'Cargo Pants',
    price: 980000, oldPrice: 1250000, badge: 'sale', category: 'accessories', color: '#100a1a', icon: '👖',
    imageUrl: img('ambush-cargo-pants'), material: 'Cotton Ripstop', fit: 'Tapered Relaxed',
    description: 'Cargo utilitarian dengan saku ganda, tali adjustable di pergelangan kaki.',
    sizes: ['S', 'M', 'L'], stock: 10, reviews: [],
  },
  {
    id: 37, brand: 'HYPEMERCH', name: 'Tech Sling Chest Bag', model: 'HM-BAG-002', productType: 'Chest Bag',
    price: 385000, badge: 'new', category: 'accessories', color: '#111827', icon: '🎒',
    imageUrl: img('tech-sling-chest-bag'), material: 'Water-Resistant Nylon', fit: 'One Size',
    description: 'Chest bag compact dengan quick-access front pocket dan hidden back zip.',
    sizes: ['One Size'], stock: 22, reviews: [],
  },
  {
    id: 38, brand: 'HYPEMERCH', name: 'Essential Tote Canvas', model: 'HM-BAG-003', productType: 'Tote Bag',
    price: 245000, category: 'accessories', color: '#d4d4d8', icon: '🎒',
    imageUrl: img('essential-tote-canvas'), material: '12oz Canvas', fit: 'Large Capacity',
    description: 'Tote canvas 12oz dengan inner pocket dan print logo minimal di sisi.',
    sizes: ['One Size'], stock: 30, reviews: [],
  },
  {
    id: 39, brand: 'HYPEMERCH', name: 'Wide Leg Denim Pants', model: 'HM-PNT-001', productType: 'Wide Leg Jeans',
    price: 620000, badge: 'hot', category: 'accessories', color: '#1e3a8a', icon: '👖',
    imageUrl: img('wide-leg-denim-pants'), material: 'Selvedge Denim 14oz', fit: 'Wide Leg',
    description: 'Denim wide leg biru deep wash, rivet kuningan dan patch kulit di pinggang.',
    sizes: ['28', '30', '32', '34', '36'], stock: 17, reviews: [],
  },
  {
    id: 40, brand: 'HYPEMERCH', name: 'Jogger Street Fleece', model: 'HM-PNT-002', productType: 'Jogger Pants',
    price: 395000, badge: 'new', category: 'accessories', color: '#1f2937', icon: '👖',
    imageUrl: img('jogger-street-fleece'), material: 'Fleece Cotton', fit: 'Tapered',
    description: 'Jogger fleece dengan rib ankle, drawcord adjustable, logo rubber di paha.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 26, reviews: [],
  },
  {
    id: 41, brand: 'HYPEMERCH', name: 'Leather Belt Matte Black', model: 'HM-ACC-001', productType: 'Leather Belt',
    price: 185000, category: 'accessories', color: '#000000', icon: '🔗',
    imageUrl: img('leather-belt-matte'), material: 'Full Grain Leather', fit: 'Adjustable 100-120cm',
    description: 'Buckle matte black minimal dengan leather strap full grain tahan lama.',
    sizes: ['One Size'], stock: 35, reviews: [],
  },
  {
    id: 42, brand: 'HYPEMERCH', name: 'Hype Logo Socks 3-Pack', model: 'HM-SOX-001', productType: 'Crew Socks (3-Pack)',
    price: 125000, badge: 'sale', category: 'accessories', color: '#ffffff', icon: '🧦',
    imageUrl: img('hype-logo-socks-3pack'), material: 'Cotton Blend', fit: 'EU 39-44',
    description: 'Tiga pasang crew socks dengan logo jacquard, cushion di tumit dan jari.',
    sizes: ['One Size'], stock: 50, reviews: [],
  },
  {
    id: 43, brand: 'HYPEMERCH', name: 'Chain Wallet Steel', model: 'HM-ACC-002', productType: 'Chain Wallet',
    price: 275000, badge: 'new', category: 'accessories', color: '#71717a', icon: '👛',
    imageUrl: img('chain-wallet-steel'), material: 'PU Leather + Steel Chain', fit: 'Bifold',
    description: 'Dompet bifold dengan chain steel detachable, slot kartu 6 + compartment uang.',
    sizes: ['One Size'], stock: 19, reviews: [],
  },
  {
    id: 44, brand: 'HYPEMERCH', name: 'Windbreaker Packable', model: 'HM-JKT-001', productType: 'Windbreaker Jacket',
    price: 485000, badge: 'hot', category: 'accessories', color: '#0ea5e9', icon: '🧥',
    imageUrl: img('windbreaker-packable'), material: 'Ripstop Nylon', fit: 'Regular',
    description: 'Windbreaker ultra ringan packable ke saku kecil, water-repellent coating DWR.',
    sizes: ['S', 'M', 'L', 'XL'], stock: 21, reviews: [],
  },
];

export const PRODUCT_COUNT = SEED_PRODUCTS.length;
