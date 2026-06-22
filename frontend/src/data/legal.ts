/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface LegalSection {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

export const PRIVACY_POLICY: LegalSection[] = [
  {
    id: 'intro',
    title: '1. Pendahuluan',
    paragraphs: [
      'Kebijakan Privasi ini menjelaskan bagaimana HypeMerch E-Commerce System ("HypeMerch", "kami") mengumpulkan, menggunakan, menyimpan, dan melindungi data pribadi Anda saat menggunakan situs web dan layanan kami.',
      'Dengan mengakses atau bertransaksi di platform HypeMerch, Anda menyetujui praktik yang diuraikan dalam dokumen ini. Jika tidak setuju, harap hentikan penggunaan layanan kami.',
    ],
  },
  {
    id: 'collect',
    title: '2. Data yang Kami Kumpulkan',
    paragraphs: ['Kami dapat mengumpulkan kategori data berikut:'],
    bullets: [
      'Identitas: nama lengkap, alamat email, nomor telepon/WhatsApp.',
      'Alamat pengiriman: jalan, kecamatan, kabupaten/kota, provinsi, kode pos.',
      'Transaksi: riwayat pesanan, metode pembayaran (tanpa menyimpan PIN/kata sandi kartu), nominal belanja.',
      'Akun: kredensial login (password di-hash secara lokal pada demo), preferensi wishlist.',
      'Komunikasi: pesan live chat helpdesk dan tiket dukungan.',
      'Teknis: data perangkat, log aktivitas, cookie sesi untuk menjaga keranjang belanja.',
    ],
  },
  {
    id: 'use',
    title: '3. Tujuan Penggunaan Data',
    paragraphs: ['Data pribadi digunakan untuk:'],
    bullets: [
      'Memproses dan mengirim pesanan ke alamat yang Anda tentukan.',
      'Menghitung ongkos kirim otomatis berdasarkan wilayah tujuan.',
      'Verifikasi pembayaran dan pencegahan penipuan transaksi.',
      'Program loyalitas HypeRewards (poin, tier member, redeem voucher).',
      'Mengirim notifikasi status pesanan, promo resmi, dan informasi drop terbatas (dapat di-opt-out).',
      'Meningkatkan kualitas produk, layanan pelanggan, dan keamanan platform.',
    ],
  },
  {
    id: 'share',
    title: '4. Pembagian Data kepada Pihak Ketiga',
    paragraphs: [
      'Kami tidak menjual data pribadi Anda. Data hanya dibagikan kepada mitra yang diperlukan untuk operasional:',
    ],
    bullets: [
      'Kurir logistik (JNE, J&T, Sicepat, HypeSend) — nama, telepon, alamat lengkap untuk pengiriman.',
      'Penyedia pembayaran (GoPay/QRIS, bank VA) — referensi transaksi dan nominal tagihan.',
      'Penyedia hosting/infrastruktur — data terenkripsi dalam penyimpanan server.',
    ],
  },
  {
    id: 'storage',
    title: '5. Penyimpanan & Keamanan',
    paragraphs: [
      'Data disimpan pada server dengan akses terbatas. Kami menerapkan enkripsi HTTPS, kontrol akses admin, dan audit log untuk aktivitas sensitif.',
      'Data transaksi disimpan minimal 5 tahun untuk keperluan akuntansi dan penyelesaian sengketa, kecuali Anda meminta penghapusan sesuai hukum yang berlaku.',
    ],
  },
  {
    id: 'rights',
    title: '6. Hak Anda sebagai Subjek Data',
    paragraphs: ['Anda berhak untuk:'],
    bullets: [
      'Mengakses dan memperbarui profil melalui menu Akun → Edit Profil.',
      'Meminta salinan data pribadi yang kami simpan via email halo@hypemerch.id.',
      'Meminta koreksi data yang tidak akurat.',
      'Menarik persetujuan pemasaran (unsubscribe newsletter).',
      'Mengajukan penghapusan akun setelah seluruh pesanan aktif diselesaikan.',
    ],
  },
  {
    id: 'cookies',
    title: '7. Cookie & Penyimpanan Lokal',
    paragraphs: [
      'Platform menggunakan localStorage untuk keranjang, sesi login, dan katalog produk agar pengalaman browsing lebih cepat. Anda dapat menghapus data browser kapan saja, namun beberapa fitur (mis. keranjang tersimpan) akan direset.',
    ],
  },
  {
    id: 'contact',
    title: '8. Kontak & Pengaduan',
    paragraphs: [
      'Data Protection Officer (DPO): Fahmi Hakam — hakamfahmi6@gmail.com',
      'Alamat korespondensi: Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213',
      'Kami akan merespons permintaan privasi dalam 14 hari kerja.',
    ],
  },
];

export const TERMS_OF_SERVICE: LegalSection[] = [
  {
    id: 'accept',
    title: '1. Penerimaan Syarat',
    paragraphs: [
      'Syarat dan Ketentuan ("Syarat") ini mengatur penggunaan situs web, aplikasi, dan layanan HypeMerch. Dengan membuat akun, menambahkan produk ke keranjang, atau menyelesaikan pembayaran, Anda dianggap telah membaca dan menyetujui Syarat ini.',
    ],
  },
  {
    id: 'account',
    title: '2. Akun Pengguna',
    paragraphs: ['Ketentuan akun member:'],
    bullets: [
      'Anda bertanggung jawab menjaga kerahasiaan email dan password.',
      'Informasi profil harus akurat agar pengiriman dan invoice tidak gagal.',
      'Satu akun tidak boleh digunakan untuk manipulasi promo, bot checkout, atau penipuan.',
      'HypeMerch berhak menangguhkan akun yang melanggar kebijakan tanpa pemberitahuan sebelumnya.',
    ],
  },
  {
    id: 'products',
    title: '3. Produk & Ketersediaan Stok',
    paragraphs: [
      'Produk limited drop dapat habis sewaktu-waktu. Stok ditampilkan real-time; pesanan dikonfirmasi setelah pembayaran berhasil.',
      'Warna produk acid wash dapat sedikit bervariasi per potong karena proses dyeing manual — ini bukan cacat produksi.',
      'Produk kurasi brand internasional dijamin autentik. Klaim keaslian wajib disertai bukti resmi dalam 7 hari.',
    ],
  },
  {
    id: 'pricing',
    title: '4. Harga, Promo & Pembayaran',
    paragraphs: ['Ketentuan harga dan promo:'],
    bullets: [
      'Harga dapat berubah tanpa pemberitahuan untuk pesanan yang belum dibayar.',
      'Kupon (HYPE50, FREEONGKIR, dll.) tidak dapat digabung kecuali dinyatakan lain.',
      'Pembayaran harus diselesaikan dalam 24 jam setelah checkout; pesanan otomatis dibatalkan jika lewat.',
      'Bukti transfer manual tidak diperlukan untuk VA/QRIS — status diperbarui otomatis pada sistem.',
    ],
  },
  {
    id: 'shipping',
    title: '5. Pengiriman & Ongkos Kirim',
    paragraphs: [
      'Ongkos kirim dihitung otomatis berdasarkan provinsi, kecamatan, kode pos, berat estimasi keranjang, dan kurir yang dipilih. Tarif mengacu standar reguler nasional dari hub Yogyakarta.',
      'Gratis ongkir berlaku untuk belanja minimal Rp 500.000 (kurir reguler). HypeSend sameday hanya untuk area Yogyakarta & sekitar Jawa Tengah.',
      'Risiko keterlambatan akibat force majeure (cuaca, bencana, gangguan kurir) berada di luar tanggung jawab HypeMerch, namun kami akan membantu eskalasi ke pihak logistik.',
    ],
  },
  {
    id: 'returns',
    title: '6. Penukaran, Retur & Refund',
    paragraphs: ['Kebijakan retur:'],
    bullets: [
      'Tukar ukuran: maks. 3 hari sejak barang diterima, tag utuh, belum dicuci/dipakai.',
      'Retur barang cacat: wajib foto unboxing dalam 24 jam; kami ganti atau refund penuh.',
      'Refund ke rekening asal membutuhkan 3–7 hari kerja setelah barang kami terima & lolos QC.',
      'Produk limited drop clearance / flash sale tidak dapat diretur kecuali cacat produksi.',
    ],
  },
  {
    id: 'ip',
    title: '7. Kekayaan Intelektual',
    paragraphs: [
      'Seluruh desain grafis HYPEMERCH, foto produk, dan konten editorial dilindungi hak cipta. Dilarang menyalin, mendistribusikan, atau menggunakan komersial tanpa izin tertulis.',
    ],
  },
  {
    id: 'liability',
    title: '8. Batasan Tanggung Jawab',
    paragraphs: [
      'HypeMerch tidak bertanggung jawab atas kerugian tidak langsung akibat penggunaan situs. Tanggung jawab maksimal kami dibatasi pada nilai transaksi pesanan yang bersangkutan.',
    ],
  },
  {
    id: 'law',
    title: '9. Hukum yang Berlaku',
    paragraphs: [
      'Syarat ini tunduk pada hukum Republik Indonesia. Sengketa diselesaikan melalui musyawarah; jika gagal, domisili hukum Pengadilan Negeri Yogyakarta.',
      'Terakhir diperbarui: Mei 2026. Pertanyaan: halo@hypemerch.id',
    ],
  },
];