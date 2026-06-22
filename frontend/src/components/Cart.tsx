/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ShoppingBag, ArrowRight, ArrowLeft, Trash2, Plus, Minus, Gift, Sparkles } from 'lucide-react';
import { CartItem } from '../types';

interface CartProps {
  cart: CartItem[];
  onUpdateQuantity: (id: string, amount: number) => void;
  onRemoveItem: (id: string) => void;
  onBack: () => void;
  onProceedToCheckout: () => void;
}

export default function Cart({
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onBack,
  onProceedToCheckout
}: CartProps) {
  
  // Calculate pricing state
  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const freeOngkirTarget = 500000;
  const neededForFreeOngkir = freeOngkirTarget - subtotal;
  const isFreeOngkir = subtotal >= freeOngkirTarget;
  const progressPercent = Math.min((subtotal / freeOngkirTarget) * 100, 100);

  if (cart.length === 0) {
    return (
      <div className="bg-[#f8fafc] text-slate-850 py-24 px-4 min-h-screen flex flex-col items-center justify-center text-center">
        <div className="p-6 bg-white shadow-sm border border-slate-200 rounded-full text-amber-500 mb-6 animate-pulse">
          <ShoppingBag size={48} className="text-amber-600" />
        </div>
        <h2 className="text-2xl font-extrabold uppercase font-sans mb-2 text-slate-900">Keranjang Belanja Kosong</h2>
        <p className="text-slate-500 text-xs sm:text-sm max-w-sm mx-auto mb-8 leading-relaxed font-sans">
          Kamu belum menambahkan item apa pun ke keranjang belanjamu. Temukan streetwear eksklusif sekarang!
        </p>
        <button
          onClick={onBack}
          className="py-3.5 px-6 bg-[#09090e] text-white hover:bg-slate-800 text-xs font-bold uppercase tracking-wider rounded font-mono flex items-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-lg"
        >
          <ArrowLeft size={14} /> LIHAT KATALOG SEKARANG
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#f8fafc] text-slate-850 py-12 px-4 sm:px-6 lg:px-8 min-h-screen">
      <div className="max-w-4xl mx-auto">
        
        {/* Header navigation bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-5 mb-8">
          <div>
            <span className="text-xs font-mono text-amber-600 block mb-0.5 font-bold tracking-wider">HYPE ORDERING</span>
            <h2 className="text-2xl font-extrabold font-sans uppercase text-slate-900">Keranjang Belanja</h2>
          </div>
          <button
            onClick={onBack}
            className="text-xs font-mono font-bold uppercase text-slate-500 hover:text-slate-800 flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft size={13} /> BELANJA LAGI
          </button>
        </div>

        {/* Free Shipping Alert Box Tracker */}
        <div className="bg-white shadow-sm border border-slate-200/80 p-5 rounded-lg mb-8">
          <div className="flex items-center gap-2.5 mb-3">
            <Gift className={isFreeOngkir ? 'text-green-500 animate-bounce' : 'text-amber-600'} size={18} />
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-800">
              {isFreeOngkir ? 'Selamat! Anda Berhak Mendapatkan EXTRA FREE ONGKIR!' : 'Klaim EXTRA FREE ONGKIR Sekarang!'}
            </span>
          </div>
          
          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-2.5">
            <div 
              className={`h-full transition-all duration-500 ${isFreeOngkir ? 'bg-green-500 shadow-sm' : 'bg-amber-500'}`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>

          <p className="text-[11px] font-sans text-slate-500">
            {isFreeOngkir ? (
              <span className="text-green-600 font-bold flex items-center gap-1">
                <Sparkles size={11} className="animate-spin text-green-500" /> Selamat, pesanan kamu sudah melebihi Rp 500.000! Ongkir dijamin Gratis oleh HypeMerch.
              </span>
            ) : (
              <span>Belanja senilai <span className="text-amber-650 font-bold text-amber-600">Rp {neededForFreeOngkir.toLocaleString('id-ID')}</span> lagi untuk mengklaim pengiriman gratis se-Indonesia!</span>
            )}
          </p>
        </div>

        {/* Cart Item Grid Area List */}
        <div className="bg-white shadow-sm border border-slate-200/80 rounded-xl p-4 sm:p-6 mb-8 space-y-5">
          {cart.map((item, index) => (
            <div 
              key={item.id}
              className={`flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 ${
                index < cart.length - 1 ? 'border-b border-slate-100' : ''
              }`}
            >
              
              {/* Product Info brief */}
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 bg-slate-50 border border-slate-100 flex items-center justify-center rounded select-none text-3xl font-bold">
                  {item.product.icon}
                </div>
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block font-bold">{item.product.brand}</span>
                  <h4 className="text-sm font-bold text-slate-800 leading-tight font-sans">{item.product.name}</h4>
                  <span className="inline-block mt-1 text-[10px] font-mono font-bold bg-amber-50 text-amber-600 px-2 py-0.5 rounded border border-amber-100">
                    SIZE: {item.selectedSize}
                  </span>
                </div>
              </div>

              {/* Interactions control column */}
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-8">
                
                {/* Quantity increment counters */}
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded">
                  <button
                    onClick={() => onUpdateQuantity(item.id, -1)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors"
                    title="Kurang"
                  >
                    <Minus size={12} />
                  </button>
                  <span className="px-3 text-xs font-mono text-slate-800 font-bold">{item.quantity}</span>
                  <button
                    onClick={() => onUpdateQuantity(item.id, 1)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 transition-colors"
                    title="Tambah"
                  >
                    <Plus size={12} />
                  </button>
                </div>

                {/* Sub price logic */}
                <div className="text-right">
                  <span className="text-[10px] font-mono text-slate-400 block font-bold">SUBTOTAL:</span>
                  <span className="text-sm font-mono font-bold text-slate-800">
                    Rp {(item.product.price * item.quantity).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Remove trash item */}
                <button
                  onClick={() => onRemoveItem(item.id)}
                  className="p-2 bg-red-50 border border-red-100 hover:border-red-400 hover:bg-red-100 rounded-md text-red-650 transition-all cursor-pointer"
                  title="Hapus Produk"
                >
                  <Trash2 size={13} className="text-red-500" />
                </button>
              </div>

            </div>
          ))}
        </div>

        {/* Pricing Subtotal Area Checkout trigger */}
        <div className="bg-white shadow-sm border border-slate-200/80 rounded-xl p-6 flex flex-col sm:flex-row justify-between items-center gap-6">
          <div>
            <span className="text-xs font-mono text-slate-400 block uppercase font-bold tracking-wider">TOTAL BELANJA ANDA:</span>
            <span className="text-3xl font-mono font-black text-amber-600">
              Rp {subtotal.toLocaleString('id-ID')}
            </span>
          </div>

          <button
            onClick={onProceedToCheckout}
            className="w-full sm:w-auto flex items-center justify-center gap-2 py-4 px-8 bg-[#09090e] hover:bg-slate-800 transition-colors text-xs font-sans font-bold uppercase tracking-widest text-white rounded-md cursor-pointer shadow-md hover:shadow-lg"
          >
            LANJUTKAN KE CHECKOUT <ArrowRight size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
