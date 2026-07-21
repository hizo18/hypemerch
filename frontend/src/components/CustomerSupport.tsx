/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SupportChatMessage, User } from '../types';
import { FAQ_DATA, COURIER_OPTIONS } from '../data';
import {
  ABOUT_STATS,
  ABOUT_TEAM,
  ABOUT_TIMELINE,
  ABOUT_VALUES,
  SHIPPING_POLICIES,
  SHIPPING_ZONES,
} from '../data/content';
import { PRIVACY_POLICY, TERMS_OF_SERVICE } from '../data/legal';
import LegalDocument from './LegalDocument';
import {
  HelpCircle,
  ChevronRight,
  ChevronDown,
  MessageSquare,
  Send,
  Headphones,
  Truck,
  MapPin,
  Package,
  Clock,
  Shield,
  Building2,
  Users,
  Target,
  Mail,
  RefreshCw,
} from 'lucide-react';

interface ChatPanelProps {
  currentUser: User | null;
  activeSessionMessages: SupportChatMessage[];
  onSendMessage: (text: string) => void;
  compact?: boolean;
}

const ChatPanel = ({ currentUser, activeSessionMessages, onSendMessage, compact = false }: ChatPanelProps) => {
  const [userMsgText, setUserMsgText] = useState<string>('');

  const handleSendMessageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userMsgText.trim()) return;
    onSendMessage(userMsgText.trim());
    setUserMsgText('');
  };

  return (
    <div
      className={`bg-[#0c0c14] border border-[#1b1b2a] rounded-xl flex flex-col justify-between relative overflow-hidden ${
        compact ? 'p-5 min-h-96' : 'p-6 sm:p-8 min-h-128'
      }`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-[#1b1b2c] pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="text-amber-500" size={18} />
            <h3 className="text-base font-bold font-sans uppercase">Hype Helpdesk</h3>
          </div>
          <button onClick={() => window.location.reload()} className="p-1.5 bg-[#10101c] border border-[#1c1c2e] text-gray-400 hover:text-white transition-colors cursor-pointer rounded z-10" title="Refresh Chat">
            <RefreshCw size={14} />
          </button>
        </div>
        {!currentUser && (
          <div className="bg-[#07070a] border border-[#1b1b2c] p-3 text-[11px] text-gray-400 mb-4 rounded">
            💬 Mode tamu aktif — masuk ke <strong className="text-amber-500">Akun</strong> untuk riwayat lengkap.
          </div>
        )}
        <div className={`space-y-3 overflow-y-auto pr-1 mb-4 ${compact ? 'max-h-52' : 'max-h-76'}`}>
          <div className="flex justify-start">
            <div className="bg-[#10101c] border border-[#1c1c2e] text-gray-300 p-3 rounded-lg text-xs max-w-sm rounded-tl-none">
              <span className="text-[9px] font-mono text-gray-500 block mb-1">🤖 HYPE BOT</span>
              <p>
                Halo! Ketik <strong className="text-amber-400">ongkir</strong>, <strong className="text-amber-400">ori</strong>,{' '}
                <strong className="text-amber-400">tukar</strong>, atau <strong className="text-amber-400">size</strong> untuk
                respon instan.
              </p>
            </div>
          </div>
          {activeSessionMessages.map((msg, i) => (
            <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`p-3 text-xs max-w-sm rounded-lg ${
                  msg.sender === 'user'
                    ? 'bg-amber-500 text-black font-semibold rounded-tr-none'
                    : 'bg-[#10101c] border border-[#1c1c2e] text-gray-300 rounded-tl-none'
                }`}
              >
                <span className="text-[9px] font-mono text-gray-500 uppercase block mb-1">
                  {msg.sender === 'user' ? 'Anda' : msg.sender === 'admin' ? 'Staff' : 'Bot'}
                </span>
                {msg.text}
              </div>
            </div>
          ))}
        </div>
      </div>
      <form onSubmit={handleSendMessageSubmit} className="pt-3 border-t border-[#1b1b2c] flex gap-2">
        <input
          required
          type="text"
          placeholder="Tulis pertanyaan..."
          value={userMsgText}
          onChange={e => setUserMsgText(e.target.value)}
          className="flex-grow bg-[#10101c] border border-[#1c1c2e] text-xs text-white px-4 py-3 rounded focus:outline-none focus:border-amber-500"
        />
        <button type="submit" className="bg-amber-500 hover:bg-amber-400 px-4 text-black font-bold rounded cursor-pointer">
          <Send size={13} />
        </button>
      </form>
    </div>
  );
};

interface CustomerSupportProps {
  currentUser: User | null;
  activeSessionMessages: SupportChatMessage[];
  onSendMessage: (text: string) => void;
  currentSubView?: string;
  setSubView?: (v: string) => void;
}

export default function CustomerSupport({
  currentUser,
  activeSessionMessages,
  onSendMessage,
  currentSubView = 'faq_catalog',
  setSubView,
}: CustomerSupportProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(null);

  const nav = (id: string) => setSubView?.(id);

  const pageTitle: Record<string, { label: string; sub: string }> = {
    faq_catalog: { label: 'Pusat Bantuan', sub: 'FAQ umum & live chat' },
    faq_shipping: { label: 'Pengiriman', sub: 'Kurir, estimasi, dan kebijakan' },
    about_us: { label: 'Tentang Kami', sub: 'Brand story HypeMerch' },
    helpbot: { label: 'Live Chat', sub: 'Asisten & helpdesk' },
    faq_returns: { label: 'Retur & Tukar', sub: 'Kebijakan penukaran' },
    faq_authenticity: { label: 'Keaslian Produk', sub: 'Garansi autentik' },
    faq_payment: { label: 'Pembayaran', sub: 'Metode & keamanan' },
    privacy_policy: { label: 'Kebijakan Privasi', sub: 'Perlindungan data pribadi' },
    terms_of_service: { label: 'Syarat & Ketentuan', sub: 'Ketentuan layanan HypeMerch' },
  };

  const header = pageTitle[currentSubView] || pageTitle.faq_catalog;

  const SubNav = () => (
    <div className="flex flex-wrap gap-2 mb-8">
      {[
        { id: 'faq_catalog', label: 'FAQ' },
        { id: 'faq_shipping', label: 'Pengiriman' },
        { id: 'about_us', label: 'Tentang Kami' },
        { id: 'helpbot', label: 'Live Chat' },
        { id: 'privacy_policy', label: 'Privasi' },
        { id: 'terms_of_service', label: 'Syarat' },
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => nav(tab.id)}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-full border transition-colors cursor-pointer ${
            currentSubView === tab.id
              ? 'bg-white text-black border-white'
              : 'border-white/20 text-neutral-400 hover:text-white hover:border-white/40'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );

  const ShippingPage = () => (
    <div className="space-y-8 animate-fade-in">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Clock, title: 'Cut-off', val: '17.00 WIB', sub: 'Bayar sebelum jam ini = kirim hari sama' },
          { icon: Package, title: 'Gratis Ongkir', val: 'Min. Rp 500K', sub: 'JNE/J&T reguler seluruh Indonesia' },
          { icon: Truck, title: 'Sameday', val: 'HypeSend', sub: 'Khusus area Yogyakarta 3–6 jam' },
        ].map((c, i) => (
          <div key={i} className="bg-[#0c0c14] border border-[#1b1b2a] p-5 rounded-xl">
            <c.icon className="text-amber-500 mb-3" size={22} />
            <p className="text-[10px] uppercase tracking-widest text-neutral-500">{c.title}</p>
            <p className="text-xl font-bold text-white mt-1">{c.val}</p>
            <p className="text-xs text-neutral-400 mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-4 flex items-center gap-2">
          <Truck size={16} /> Layanan Kurir & Tarif Dasar
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {COURIER_OPTIONS.map(c => (
            <div key={c.id} className="bg-[#0c0c14] border border-[#1b1b2a] p-4 rounded-lg flex justify-between items-center">
              <div>
                <p className="font-bold text-white text-sm">{c.name}</p>
                <p className="text-xs text-neutral-400">{c.service}</p>
              </div>
              <div className="text-right">
                <p className="text-amber-400 font-mono font-bold text-sm">Rp {c.cost.toLocaleString('id-ID')}</p>
                <p className="text-[10px] text-neutral-500">{c.etd}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-4">Estimasi per Wilayah</h3>
        <div className="overflow-x-auto rounded-xl border border-[#1b1b2a]">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#151522] text-neutral-400 uppercase tracking-wider">
              <tr>
                <th className="p-3 font-bold">Wilayah</th>
                <th className="p-3 font-bold">JNE</th>
                <th className="p-3 font-bold">J&T</th>
                <th className="p-3 font-bold">Sicepat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1b1b2a]">
              {SHIPPING_ZONES.map((z, i) => (
                <tr key={i} className="bg-[#0c0c14] text-neutral-300 hover:bg-[#12121e]">
                  <td className="p-3 font-medium text-white">{z.region}</td>
                  <td className="p-3">{z.jne}</td>
                  <td className="p-3">{z.jnt}</td>
                  <td className="p-3">{z.sicepat}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500">Kebijakan Pengiriman</h3>
        {SHIPPING_POLICIES.map((p, i) => (
          <div key={i} className="bg-[#0c0c14] border border-[#1b1b2a] p-5 rounded-xl">
            <h4 className="font-bold text-white text-sm mb-2 flex items-center gap-2">
              <Shield size={14} className="text-amber-500" />
              {p.title}
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">{p.body}</p>
          </div>
        ))}
      </div>

      <div className="bg-amber-500/10 border border-amber-500/25 p-5 rounded-xl flex items-start gap-3">
        <MapPin className="text-amber-500 shrink-0" size={20} />
        <div>
          <p className="font-bold text-amber-400 text-sm">Hub Pengiriman Yogyakarta</p>
          <p className="text-xs text-neutral-300 mt-1 leading-relaxed">
            Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213 · Senin–Sabtu 09.00–18.00 WIB
          </p>
        </div>
      </div>
    </div>
  );

  const AboutPage = () => (
    <div className="space-y-10 animate-fade-in">
      <section className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1a1510] to-[#0a0a0a] p-8 lg:p-12 border border-[#1b1b2a]">
        <p className="text-[10px] uppercase tracking-[0.35em] text-amber-400 mb-3">Since 2022 · Yogyakarta</p>
        <h2 className="font-display text-3xl lg:text-5xl font-bold text-white uppercase tracking-tight mb-4">
          HypeMerch
          <br />
          <span className="text-amber-500">Streetwear, Elevated.</span>
        </h2>
        <p className="text-neutral-400 text-sm max-w-2xl leading-relaxed">
          HypeMerch adalah platform e-commerce streetwear premium yang menggabungkan rilisan desain lokal eksklusif
          dengan kurasi brand internasional autentik. Kami percaya fashion jalanan bukan sekadar pakaian — ini adalah
          ekspresi identitas generasi urban Indonesia.
        </p>
      </section>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ABOUT_STATS.map((s, i) => (
          <div key={i} className="bg-[#0c0c14] border border-[#1b1b2a] p-5 rounded-xl text-center">
            <p className="text-2xl font-display font-bold text-amber-400">{s.value}</p>
            <p className="text-[10px] uppercase tracking-widest text-neutral-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <section>
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-6 flex items-center gap-2">
          <Target size={16} /> Nilai Inti
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ABOUT_VALUES.map((v, i) => (
            <div key={i} className="bg-[#0c0c14] border border-[#1b1b2a] p-6 rounded-xl">
              <span className="text-3xl block mb-3">{v.icon}</span>
              <h4 className="font-bold text-white mb-2">{v.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-6">Perjalanan Brand</h3>
        <div className="space-y-4 border-l-2 border-amber-500/30 pl-6 ml-2">
          {ABOUT_TIMELINE.map((t, i) => (
            <div key={i} className="relative">
              <span className="absolute -left-[1.6rem] w-3 h-3 rounded-full bg-amber-500 border-2 border-[#07070a]" />
              <p className="text-amber-500 font-mono text-xs font-bold">{t.year}</p>
              <h4 className="font-bold text-white text-sm mt-0.5">{t.title}</h4>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{t.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 mb-6 flex items-center gap-2">
          <Users size={16} /> Tim
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ABOUT_TEAM.map((m, i) => (
            <div key={i} className="bg-[#0c0c14] border border-[#1b1b2a] p-5 rounded-xl">
              <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-500 font-bold mb-3">
                {m.name.slice(0, 2)}
              </div>
              <h4 className="font-bold text-white text-sm">{m.name}</h4>
              <p className="text-[10px] text-amber-500 uppercase tracking-wider mt-0.5">{m.role}</p>
              <p className="text-xs text-neutral-400 mt-2 leading-relaxed">{m.bio}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="bg-[#0c0c14] border border-[#1b1b2a] p-6 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Building2 className="text-amber-500" size={24} />
          <div>
            <p className="font-bold text-white text-sm">Kantor & Showroom</p>
            <p className="text-xs text-neutral-400">Yogyakarta, Indonesia</p>
          </div>
        </div>
        <a href="mailto:halo@hypemerch.id" className="flex items-center gap-2 text-amber-400 text-sm font-medium hover:underline">
          <Mail size={16} />
          halo@hypemerch.id
        </a>
      </div>
    </div>
  );

  const TopicFaq = (topic: string) => {
    const extra: Record<string, { q: string; a: string }[]> = {
      faq_returns: [
        { q: 'Berapa lama batas retur?', a: 'Maksimal 3 hari kalender sejak barang diterima. Wajib unboxing video untuk klaim.' },
        { q: 'Syarat barang retur?', a: 'Tag label utuh, belum dicuci, belum dipakai harian, dalam kondisi seperti baru.' },
        { q: 'Bisa tukar ukuran saja?', a: 'Ya, tukar ukuran gratis 1× untuk member Gold ke atas. Bronze/Silver dikenakan ongkir balik.' },
      ],
      faq_authenticity: [
        { q: 'Bagaimana jaminan keaslian?', a: 'Setiap item kurasi dilengkapi sertifikat autentikasi internal + invoice resmi. Palsu = uang kembali 200%.' },
        { q: 'Dari mana produk Palace/Stüssy?', a: 'Distribusi partner resmi UK/US dengan dokumentasi supply chain yang diaudit tahunan.' },
      ],
      faq_payment: [
        { q: 'Metode pembayaran apa saja?', a: 'GoPay/QRIS, Virtual Account BCA & Mandiri, Kartu Kredit/Debit (3D Secure).' },
        { q: 'Berapa lama verifikasi VA?', a: 'Otomatis 1–15 menit setelah transfer sesuai nominal unik di invoice checkout.' },
      ],
    };
    const items = extra[topic] || FAQ_DATA;
    return (
      <div className="space-y-3">
        {items.map((faq, idx) => {
          const isOpen = openFaqIdx === idx;
          return (
            <div key={idx} className="bg-[#0c0c14] border border-[#1b1b2a] rounded-lg overflow-hidden">
              <button
                onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                className="w-full text-left p-4 flex items-center justify-between gap-4 text-sm font-semibold text-white hover:bg-white/5 cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <HelpCircle size={15} className="text-amber-500 shrink-0" />
                  {faq.q}
                </span>
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
              {isOpen && (
                <div className="p-4 pt-0 text-xs text-neutral-400 leading-relaxed border-t border-[#1b1b2a]">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="bg-[#07070a] text-white min-h-screen py-10 px-4 sm:px-6 lg:px-10">
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <span className="text-[10px] uppercase tracking-[0.3em] text-amber-500 font-bold">Support Center</span>
          <h1 className="font-display text-3xl lg:text-4xl font-bold uppercase tracking-tight mt-1">{header.label}</h1>
          <p className="text-neutral-500 text-sm mt-1">{header.sub}</p>
        </div>

        <SubNav />

        {currentSubView === 'about_us' && <AboutPage />}

        {currentSubView === 'privacy_policy' && (
          <LegalDocument
            title="Kebijakan Privasi"
            subtitle="Bagaimana HypeMerch melindungi dan menggunakan data Anda"
            updatedAt="22 Mei 2026"
            sections={PRIVACY_POLICY}
            onBack={() => nav('faq_catalog')}
          />
        )}

        {currentSubView === 'terms_of_service' && (
          <LegalDocument
            title="Syarat & Ketentuan Layanan"
            subtitle="Ketentuan penggunaan platform dan transaksi di HypeMerch"
            updatedAt="22 Mei 2026"
            sections={TERMS_OF_SERVICE}
            onBack={() => nav('faq_catalog')}
          />
        )}

        {currentSubView === 'faq_shipping' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">
              <ShippingPage />
            </div>
            <div className="lg:col-span-5">
              <ChatPanel currentUser={currentUser} activeSessionMessages={activeSessionMessages} onSendMessage={onSendMessage} compact />
            </div>
          </div>
        )}

        {currentSubView === 'helpbot' && (
          <div className="max-w-xl mx-auto">
            <ChatPanel currentUser={currentUser} activeSessionMessages={activeSessionMessages} onSendMessage={onSendMessage} />
          </div>
        )}

        {['faq_returns', 'faq_authenticity', 'faq_payment'].includes(currentSubView) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7">{TopicFaq(currentSubView)}</div>
            <div className="lg:col-span-5">
              <ChatPanel currentUser={currentUser} activeSessionMessages={activeSessionMessages} onSendMessage={onSendMessage} compact />
            </div>
          </div>
        )}

        {(currentSubView === 'faq_catalog' || !pageTitle[currentSubView]) &&
          currentSubView !== 'about_us' &&
          currentSubView !== 'faq_shipping' &&
          currentSubView !== 'helpbot' &&
          currentSubView !== 'privacy_policy' &&
          currentSubView !== 'terms_of_service' &&
          !['faq_returns', 'faq_authenticity', 'faq_payment'].includes(currentSubView) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-3">
                {FAQ_DATA.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="bg-[#0c0c14] border border-[#1b1b2a] rounded-lg overflow-hidden">
                      <button
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="w-full text-left p-4 flex items-center justify-between gap-4 text-sm font-semibold text-white hover:bg-white/5 cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <HelpCircle size={15} className="text-amber-500 shrink-0" />
                          {faq.q}
                        </span>
                        {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                      </button>
                      {isOpen && (
                        <div className="p-4 pt-0 text-xs text-neutral-400 leading-relaxed border-t border-[#1b1b2a]">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="bg-gradient-to-br from-[#0c0c14] to-[#121221] border border-[#1b1b2a] p-6 rounded-xl flex items-start gap-4">
                <Headphones className="text-amber-500 shrink-0" size={22} />
                <div>
                  <h4 className="font-bold uppercase text-sm text-white">Jam Operasional</h4>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    Senin–Minggu 09.00–21.00 WIB · Respons chat rata-rata &lt; 5 menit pada jam sibuk.
                  </p>
                </div>
              </div>
            </div>
            <div className="lg:col-span-6">
              <ChatPanel currentUser={currentUser} activeSessionMessages={activeSessionMessages} onSendMessage={onSendMessage} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
