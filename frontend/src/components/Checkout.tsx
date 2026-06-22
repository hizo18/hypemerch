/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Truck,
  CreditCard,
  Receipt,
  AlertCircle,
  RefreshCw,
  MapPin,
  Scale,
} from 'lucide-react';
import { CartItem, Coupon, Order } from '../types';
import { PAYMENT_METHODS } from '../data';
import { validateAndApplyCoupon, normalizeCouponCode } from '../utils/couponCalculator';
import {
  PROVINCES,
  getRegenciesByProvince,
  getDistrictsByRegency,
  getProvince,
  validatePostalCode,
} from '../data/regions';
import {
  calculateCartWeightKg,
  calculateCourierRates,
  formatFullAddress,
  isAddressComplete,
  CalculatedCourierRate,
} from '../utils/shippingCalculator';

interface CheckoutProps {
  cart: CartItem[];
  coupons: Coupon[];
  currentUser: { email: string; name: string; phone?: string; address?: string } | null;
  onBack: () => void;
  onSubmitOrder: (order: Order) => void;
  onClearCart: () => void;
  setView: (view: string) => void;
  setSubView?: (subView: string) => void;
}

export default function Checkout({
  cart,
  coupons,
  currentUser,
  onBack,
  onSubmitOrder,
  onClearCart,
  setView,
  setSubView,
}: CheckoutProps) {
  const [shippingName, setShippingName] = useState(currentUser?.name || '');
  const [shippingPhone, setShippingPhone] = useState(currentUser?.phone || '');
  const [street, setStreet] = useState('');
  const [provinceCode, setProvinceCode] = useState('34');
  const [regencyCode, setRegencyCode] = useState('3404');
  const [regencyManual, setRegencyManual] = useState('');
  const [districtCode, setDistrictCode] = useState('340407');
  const [districtManual, setDistrictManual] = useState('');
  const [postalCode, setPostalCode] = useState('55213');

  const [selectedCourierId, setSelectedCourierId] = useState('jne');
  const [selectedPayment, setSelectedPayment] = useState(PAYMENT_METHODS[0]);
  const [activeInvoice, setActiveInvoice] = useState<Order | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [addressError, setAddressError] = useState<string | null>(null);
  const [postalError, setPostalError] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<ReturnType<typeof validateAndApplyCoupon> | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);

  const regencyOptions = useMemo(() => getRegenciesByProvince(provinceCode), [provinceCode]);
  const districtOptions = useMemo(
    () => (regencyCode && !regencyCode.startsWith('manual') ? getDistrictsByRegency(regencyCode) : []),
    [regencyCode]
  );
  const useManualRegency = regencyOptions.length === 0;
  const useManualDistrict = !useManualRegency && districtOptions.length === 0;

  const regencyName =
    useManualRegency
      ? regencyManual
      : regencyOptions.find(r => r.code === regencyCode)?.name || '';
  const districtLabel =
    useManualDistrict
      ? districtManual
      : districtOptions.find(d => d.code === districtCode)?.name || districtManual;

  const province = getProvince(provinceCode);
  const cartWeight = useMemo(() => calculateCartWeightKg(cart), [cart]);

  const courierRates = useMemo(
    () => calculateCourierRates(cart, provinceCode, postalCode),
    [cart, provinceCode, postalCode]
  );

  const effectiveRegencyKey = useManualRegency
    ? regencyManual.trim()
      ? 'manual'
      : ''
    : regencyCode;

  const addressReady = isAddressComplete(
    provinceCode,
    effectiveRegencyKey,
    districtLabel,
    postalCode,
    street
  );

  useEffect(() => {
    if (!courierRates) return;
    const current = courierRates.find(c => c.id === selectedCourierId);
    if (!current?.available) {
      const first = courierRates.find(c => c.available);
      if (first) setSelectedCourierId(first.id);
    }
  }, [courierRates, selectedCourierId]);

  useEffect(() => {
    if (postalCode.length === 5 && provinceCode) {
      if (!validatePostalCode(postalCode, provinceCode)) {
        setPostalError('Kode pos tidak cocok dengan provinsi yang dipilih.');
      } else {
        setPostalError(null);
      }
    } else {
      setPostalError(null);
    }
  }, [postalCode, provinceCode]);

  const handleProvinceChange = (code: string) => {
    setProvinceCode(code);
    const regs = getRegenciesByProvince(code);
    if (regs.length > 0) {
      setRegencyCode(regs[0].code);
      const dists = getDistrictsByRegency(regs[0].code);
      setDistrictCode(dists[0]?.code || '');
      setDistrictManual('');
    } else {
      setRegencyCode('manual');
      setRegencyManual('');
      setDistrictManual('');
    }
  };

  const handleRegencyChange = (code: string) => {
    setRegencyCode(code);
    const dists = getDistrictsByRegency(code);
    if (dists.length > 0) {
      setDistrictCode(dists[0].code);
      setDistrictManual('');
    } else {
      setDistrictCode('');
      setDistrictManual('');
    }
  };

  const selectedCourier: CalculatedCourierRate | undefined = courierRates?.find(
    c => c.id === selectedCourierId
  );

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountAmount =
    appliedCoupon?.valid && !appliedCoupon.freeShippingOverride ? appliedCoupon.discountAmount : 0;
  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const isFreeShipping =
    afterDiscount >= 500000 || (appliedCoupon?.valid && appliedCoupon.freeShippingOverride);
  const rawShippingCost = addressReady && selectedCourier?.available ? selectedCourier.cost : 0;
  const shippingCost = isFreeShipping ? 0 : rawShippingCost;
  const grandTotal = afterDiscount + shippingCost;

  const handleApplyCoupon = () => {
    const result = validateAndApplyCoupon(couponInput, subtotal, coupons);
    setAppliedCoupon(result);
    setCouponMessage(result.message);
    if (result.valid) {
      setCouponInput(normalizeCouponCode(couponInput));
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponInput('');
    setCouponMessage(null);
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();

    if (!shippingName.trim() || !shippingPhone.trim()) {
      setAddressError('Nama dan nomor telepon wajib diisi.');
      return;
    }
    if (!addressReady || postalError) {
      setAddressError(
        postalError ||
          'Lengkapi alamat: jalan, provinsi, kabupaten, kecamatan, dan kode pos 5 digit yang valid.'
      );
      return;
    }
    if (!selectedCourier?.available) {
      setAddressError('Pilih kurir yang tersedia untuk wilayah tujuan Anda.');
      return;
    }

    setAddressError(null);
    setIsProcessing(true);

    const fullAddress = formatFullAddress({
      street,
      districtLabel,
      regencyName,
      provinceName: province?.name || '',
      postalCode,
    });

    setTimeout(() => {
      const generatedOrder: Order = {
        id: 'HYPE-' + Math.floor(Math.random() * 900000 + 100000),
        userEmail: currentUser?.email || 'guest@hypemerch.id',
        items: cart.map(i => ({
          productId: i.product.id,
          name: i.product.name,
          quantity: i.quantity,
          selectedSize: i.selectedSize,
          price: i.product.price,
        })),
        subtotal,
        discountAmount: discountAmount > 0 ? discountAmount : undefined,
        couponCode: appliedCoupon?.valid ? normalizeCouponCode(couponInput) : undefined,
        shippingCost,
        total: grandTotal,
        courier: {
          name: selectedCourier.name,
          service: selectedCourier.service,
          cost: shippingCost,
          etd: selectedCourier.etd,
        },
        paymentMethod: {
          id: selectedPayment.id,
          name: selectedPayment.name,
        },
        shippingAddress: fullAddress,
        shippingName,
        shippingPhone,
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
      };

      setActiveInvoice(generatedOrder);
      setIsProcessing(false);
    }, 1200);
  };

  const handleSimulatePaymentSuccess = () => {
    if (!activeInvoice) return;
    onSubmitOrder({ ...activeInvoice, status: 'Paid' });
    onClearCart();
    setTimeout(() => {
      setActiveInvoice(null);
      setView('account');
    }, 600);
  };

  return (
    <div className="bg-[#f5f5f5] text-slate-800 py-10 px-4 sm:px-6 lg:px-10 min-h-screen relative font-sans">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-600 hover:text-amber-500 mb-8 cursor-pointer"
        >
          <ArrowLeft size={14} /> Kembali ke Keranjang
        </button>

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-6">
            {/* Alamat terstruktur */}
            <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
                <MapPin className="text-amber-600" size={18} />
                <h3 className="text-xl font-bold uppercase text-slate-900">Alamat Pengiriman</h3>
              </div>

              {addressError && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded text-xs flex items-center gap-2 mb-4">
                  <AlertCircle size={14} /> {addressError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                    Nama Penerima
                  </label>
                  <input
                    required
                    type="text"
                    value={shippingName}
                    onChange={e => setShippingName(e.target.value)}
                    className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                    No. HP / WhatsApp
                  </label>
                  <input
                    required
                    type="tel"
                    value={shippingPhone}
                    onChange={e => setShippingPhone(e.target.value)}
                    className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                    Alamat Jalan (RT/RW, No., Patokan)
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={street}
                    onChange={e => setStreet(e.target.value)}
                    placeholder="Jl. Malioboro No. 88, RT 01 RW 02"
                    className="w-full border border-slate-200 text-sm p-3 rounded resize-none focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                    Provinsi
                  </label>
                  <select
                    value={provinceCode}
                    onChange={e => handleProvinceChange(e.target.value)}
                    className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none cursor-pointer"
                  >
                    {PROVINCES.map(p => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                    Kode Pos
                  </label>
                  <input
                    required
                    type="text"
                    maxLength={5}
                    value={postalCode}
                    onChange={e => setPostalCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    placeholder="55213"
                    className={`w-full border text-sm p-3 rounded focus:outline-none focus:border-amber-500 ${
                      postalError ? 'border-red-400 bg-red-50' : 'border-slate-200'
                    }`}
                  />
                  {postalError && (
                    <p className="text-[10px] text-red-500 mt-1">{postalError}</p>
                  )}
                </div>

                {useManualRegency ? (
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                      Kabupaten / Kota
                    </label>
                    <input
                      required
                      type="text"
                      value={regencyManual}
                      onChange={e => setRegencyManual(e.target.value)}
                      placeholder="Nama kabupaten/kota"
                      className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                      Kabupaten / Kota
                    </label>
                    <select
                      value={regencyCode}
                      onChange={e => handleRegencyChange(e.target.value)}
                      className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none cursor-pointer"
                    >
                      {regencyOptions.map(r => (
                        <option key={r.code} value={r.code}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {useManualDistrict || useManualRegency ? (
                  <div className={useManualRegency ? '' : ''}>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                      Kecamatan
                    </label>
                    <input
                      required
                      type="text"
                      value={districtManual}
                      onChange={e => setDistrictManual(e.target.value)}
                      placeholder="Nama kecamatan"
                      className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">
                      Kecamatan
                    </label>
                    <select
                      value={districtCode}
                      onChange={e => setDistrictCode(e.target.value)}
                      className="w-full border border-slate-200 text-sm p-3 rounded focus:border-amber-500 focus:outline-none cursor-pointer"
                    >
                      {districtOptions.map(d => (
                        <option key={d.code} value={d.code}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {addressReady && province && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-100 rounded-lg text-xs text-amber-800">
                  <strong>Preview alamat:</strong>{' '}
                  {formatFullAddress({
                    street,
                    districtLabel,
                    regencyName,
                    provinceName: province.name,
                    postalCode,
                  })}
                </div>
              )}
            </div>

            {/* Kurir — tarif otomatis */}
            <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Truck className="text-amber-600" size={18} />
                  <h3 className="text-xl font-bold uppercase text-slate-900">Kurir & Ongkir</h3>
                </div>
                {addressReady && (
                  <span className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                    <Scale size={12} />
                    {cartWeight} kg
                  </span>
                )}
              </div>

              {!addressReady ? (
                <p className="text-sm text-slate-500 bg-slate-50 border border-dashed border-slate-200 p-4 rounded-lg">
                  Lengkapi provinsi, kabupaten, kecamatan, kode pos, dan alamat jalan untuk menghitung ongkir
                  otomatis sesuai tarif nasional dari hub Yogyakarta.
                </p>
              ) : (
                <>
                  {isFreeShipping && (
                    <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded text-xs mb-4 font-bold flex items-center gap-2">
                      <CheckCircle2 size={14} />
                      Gratis ongkir aktif (belanja ≥ Rp 500.000)
                    </div>
                  )}

                  <p className="text-[10px] text-slate-500 font-mono mb-3 uppercase tracking-wider">
                    Zona tujuan: {province.name} (Zona {province.zone}) · Tarif reguler
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {courierRates?.map(cur => (
                      <label
                        key={cur.id}
                        className={`p-4 border rounded-lg flex flex-col transition-all ${
                          !cur.available
                            ? 'opacity-40 cursor-not-allowed border-slate-100 bg-slate-50'
                            : selectedCourierId === cur.id
                              ? 'border-amber-500 bg-amber-500/5 cursor-pointer'
                              : 'border-slate-200 hover:border-slate-300 cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold">{cur.name}</span>
                          <input
                            type="radio"
                            disabled={!cur.available}
                            checked={selectedCourierId === cur.id}
                            onChange={() => cur.available && setSelectedCourierId(cur.id)}
                            className="accent-amber-500"
                          />
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {cur.service} · {cur.etd}
                        </span>
                        <span className="text-sm font-mono font-bold text-amber-600 mt-2">
                          {!cur.available ? (
                            'Tidak tersedia'
                          ) : isFreeShipping ? (
                            <>
                              <span className="line-through text-slate-400 mr-1">
                                Rp {cur.cost.toLocaleString('id-ID')}
                              </span>
                              <span className="text-green-600">GRATIS</span>
                            </>
                          ) : (
                            `Rp ${cur.cost.toLocaleString('id-ID')}`
                          )}
                        </span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Kupon diskon */}
            <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sm:p-8">
              <h3 className="text-lg font-bold uppercase text-slate-900 mb-4">Kode Kupon / Diskon</h3>
              {appliedCoupon?.valid ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-green-800">
                      ✓ {appliedCoupon.coupon?.code} diterapkan
                    </p>
                    <p className="text-xs text-green-700 mt-0.5">{appliedCoupon.coupon?.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                  >
                    Hapus Kupon
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={e => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Contoh: HYPE50"
                    className="flex-grow border border-slate-200 text-sm p-3 rounded uppercase focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    className="py-3 px-6 bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold uppercase rounded cursor-pointer"
                  >
                    Terapkan
                  </button>
                </div>
              )}
              {couponMessage && !appliedCoupon?.valid && (
                <p className="text-xs text-red-500 mt-2">{couponMessage}</p>
              )}
              <p className="text-[10px] text-slate-400 mt-3 font-mono">
                Kupon aktif: {coupons.filter(c => c.isActive).map(c => c.code).join(', ') || '—'}
              </p>
            </div>

            {/* Pembayaran */}
            <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2 mb-6 border-b border-slate-100 pb-3">
                <CreditCard className="text-amber-600" size={18} />
                <h3 className="text-xl font-bold uppercase text-slate-900">Pembayaran</h3>
              </div>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(pay => (
                  <label
                    key={pay.id}
                    onClick={() => setSelectedPayment(pay)}
                    className={`p-4 border rounded-lg cursor-pointer flex items-start gap-3 ${
                      selectedPayment.id === pay.id
                        ? 'border-amber-500 bg-amber-500/5'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      checked={selectedPayment.id === pay.id}
                      onChange={() => setSelectedPayment(pay)}
                      className="accent-amber-500 mt-0.5"
                    />
                    <div>
                      <span className="text-xs font-bold block">{pay.name}</span>
                      <span className="text-[10px] text-slate-500">{pay.help}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Ringkasan */}
          <div className="lg:col-span-5">
            <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-6 sticky top-24 space-y-5">
              <h3 className="text-lg font-bold uppercase border-b border-slate-100 pb-3">Ringkasan</h3>

              <div className="max-h-48 overflow-y-auto space-y-2 text-xs">
                {cart.map(i => (
                  <div key={i.id} className="flex justify-between py-1 border-b border-slate-50">
                    <span className="text-slate-600 truncate max-w-[55%]">
                      {i.product.name} ({i.selectedSize}) ×{i.quantity}
                    </span>
                    <span className="font-mono font-bold">
                      Rp {(i.product.price * i.quantity).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-mono font-bold">Rp {subtotal.toLocaleString('id-ID')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Diskon ({appliedCoupon?.coupon?.code})</span>
                    <span className="font-mono font-bold">
                      − Rp {discountAmount.toLocaleString('id-ID')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-slate-500">
                    Ongkir {selectedCourier ? `(${selectedCourier.name})` : ''}
                  </span>
                  {!addressReady ? (
                    <span className="text-slate-400 italic">—</span>
                  ) : isFreeShipping ? (
                    <span className="text-green-600 font-bold">GRATIS</span>
                  ) : (
                    <span className="font-mono font-bold">
                      Rp {shippingCost.toLocaleString('id-ID')}
                    </span>
                  )}
                </div>
                <div className="flex justify-between text-sm pt-2 border-t border-slate-100">
                  <span className="font-bold text-amber-600">Total</span>
                  <span className="font-mono font-black text-lg">
                    Rp {grandTotal.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing || !addressReady}
                className="w-full py-4 bg-[#09090e] hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-widest rounded-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="animate-spin" size={14} /> Memproses...
                  </>
                ) : (
                  <>
                    <ShieldCheck size={14} /> Bayar Sekarang
                  </>
                )}
              </button>

              <p className="text-[10px] text-slate-400 text-center">
                Dengan checkout, Anda menyetujui{' '}
                <button
                  type="button"
                  onClick={() => {
                    setView('support');
                    setSubView?.('terms_of_service');
                    window.scrollTo(0, 0);
                  }}
                  className="text-amber-600 underline cursor-pointer"
                >
                  Syarat & Ketentuan
                </button>
              </p>
            </div>
          </div>
        </form>
      </div>

      {activeInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white border rounded-xl p-6 max-w-md w-full space-y-5 shadow-2xl">
            <div className="text-center">
              <Receipt className="mx-auto text-amber-600 mb-3" size={32} />
              <h4 className="text-xl font-bold uppercase">Invoice {activeInvoice.id}</h4>
            </div>
            <div className="bg-slate-50 p-4 rounded text-xs space-y-2">
              <div className="flex justify-between">
                <span>Ongkir</span>
                <span className="font-bold">
                  Rp {activeInvoice.shippingCost.toLocaleString('id-ID')} ({activeInvoice.courier.name})
                </span>
              </div>
              <div className="flex justify-between font-bold text-amber-600">
                <span>Total</span>
                <span>Rp {activeInvoice.total.toLocaleString('id-ID')}</span>
              </div>
              <p className="text-slate-500 pt-2 border-t">{activeInvoice.shippingAddress}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveInvoice(null)}
                className="flex-1 py-3 border rounded text-xs font-bold cursor-pointer"
              >
                Nanti
              </button>
              <button
                onClick={handleSimulatePaymentSuccess}
                className="flex-1 py-3 bg-green-600 text-white rounded text-xs font-bold cursor-pointer"
              >
                Bayar ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
