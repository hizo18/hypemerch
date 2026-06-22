/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { User as UserType, Order } from '../types';
import { api } from '../utils/api';

import { REWARD_EARN_RULES, REWARD_REDEEM_ITEMS, REWARD_TIERS } from '../data/content';
import {
  LogIn,
  UserPlus,
  FileText,
  Settings,
  Truck,
  CheckCircle2,
  Clock,
  Gift,
  Star,
  Trophy,
  ChevronRight,
  Sparkles,
  Crown,
  Zap,
} from 'lucide-react';

interface AccountSystemProps {
  currentUser: UserType | null;
  onLogin: (user: UserType) => void;
  onRegister: (user: UserType) => void;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  currentSubView?: string;
  setSubView?: (v: string) => void;
}

function calcPoints(orders: Order[], email: string): number {
  const spent = orders
    .filter(o => o.userEmail === email && o.status !== 'Pending')
    .reduce((acc, o) => acc + o.total, 0);
  const base = Math.floor(spent / 1000);
  const profileBonus = 100;
  const reviewBonus = orders.filter(o => o.userEmail === email).length * 25;
  return base + profileBonus + reviewBonus;
}

function getTier(points: number) {
  const sorted = [...REWARD_TIERS].sort((a, b) => b.minPoints - a.minPoints);
  return sorted.find(t => points >= t.minPoints) || REWARD_TIERS[0];
}

function nextTier(points: number) {
  return REWARD_TIERS.find(t => t.minPoints > points);
}

export default function AccountSystem({
  currentUser,
  onLogin,
  onRegister,
  orders,
  onUpdateOrderStatus,
  currentSubView = 'dashboard',
  setSubView,
}: AccountSystemProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [email, setEmail] = useState('hakamfahmi6@gmail.com');
  const [password, setPassword] = useState('password');
  const [name, setName] = useState('Fahmi Hakam');
  const [phone, setPhone] = useState('081234567890');
  const [address, setAddress] = useState('Jl. Malioboro No. 88, Gedongtengen, Yogyakarta 55213');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [redeemMsg, setRedeemMsg] = useState<string | null>(null);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState(false);
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isForgotLoading, setIsForgotLoading] = useState(false);

  React.useEffect(() => {
    if (currentSubView === 'register') setIsRegisterMode(true);
    if (currentSubView === 'login') setIsRegisterMode(false);
  }, [currentSubView]);

  const nav = (id: string) => setSubView?.(id);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setAuthError(null);
    if (isRegisterMode) {
      if (!name.trim()) {
        setAuthError('Nama lengkap wajib diisi!');
        return;
      }
      try {
        const res = await api.post('/register', {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          phone: phone.trim(),
          address: address.trim(),
        });
        if (res.data && res.data.token) {
          localStorage.setItem('hype_auth_token', res.data.token);
          onLogin(res.data.user);
        }
      } catch (err: any) {
        setAuthError(err.response?.data?.message || 'Registrasi gagal.');
      }
    } else {
      try {
        const res = await api.post('/login', {
          email: email.trim().toLowerCase(),
          password: password.trim(),
        });
        if (res.data && res.data.token) {
          localStorage.setItem('hype_auth_token', res.data.token);
          onLogin(res.data.user);
        }
      } catch (err: any) {
        setAuthError(err.response?.data?.message || 'Email atau password salah.');
      }
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;

    setAuthError(null);
    setSuccessMessage(null);
    setIsForgotLoading(true);

    try {
      const res = await api.post('/forgot-password', {
        email: forgotEmail.trim().toLowerCase(),
      });
      if (res.data && res.data.status === 'success') {
        setIsOtpMode(true);
        setSuccessMessage(res.data.message);
      }
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Gagal mengirim kode OTP.');
    } finally {
      setIsForgotLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !otpCode.trim() || !newPassword.trim() || !confirmNewPassword.trim()) return;

    if (newPassword !== confirmNewPassword) {
      setAuthError('Sandi baru dan konfirmasi sandi tidak cocok.');
      return;
    }

    setAuthError(null);
    setSuccessMessage(null);
    setIsForgotLoading(true);

    try {
      const res = await api.post('/reset-password', {
        email: forgotEmail.trim().toLowerCase(),
        otp: otpCode.trim(),
        password: newPassword,
        password_confirmation: confirmNewPassword,
      });
      if (res.data && res.data.status === 'success') {
        setIsForgotPasswordMode(false);
        setIsOtpMode(false);
        setSuccessMessage(res.data.message);
        setOtpCode('');
        setNewPassword('');
        setConfirmNewPassword('');
        setPassword('');
      }
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Gagal mereset sandi.');
    } finally {
      setIsForgotLoading(false);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    try {
      const res = await api.put('/profile', {
        name: editName,
        phone: editPhone,
        address: editAddress,
      });
      if (res.data && res.data.user) {
        onLogin(res.data.user);
        setIsEditMode(false);
      }
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Gagal memperbarui profil.');
    }
  };

  const startEditProfile = () => {
    if (!currentUser) return;
    setEditName(currentUser.name);
    setEditPhone(currentUser.phone || '');
    setEditAddress(currentUser.address || '');
    setIsEditMode(true);
    nav('edit_profile');
  };

  const userOrders = orders.filter(o => o.userEmail === currentUser?.email);
  const points = useMemo(
    () => (currentUser ? calcPoints(orders, currentUser.email) : 0),
    [orders, currentUser]
  );
  const tier = getTier(points);
  const next = nextTier(points);
  const progressToNext = next
    ? Math.min(100, ((points - tier.minPoints) / (next.minPoints - tier.minPoints)) * 100)
    : 100;

  const handleRedeem = (title: string, cost: number, code: string) => {
    if (points < cost) {
      setRedeemMsg(`Poin tidak cukup. Butuh ${cost} poin, Anda punya ${points}.`);
    } else {
      setRedeemMsg(`Berhasil redeem "${title}"! Gunakan kode ${code} di checkout.`);
    }
    setTimeout(() => setRedeemMsg(null), 4000);
  };

  const AccountNav = () => (
    <nav className="bg-white border border-slate-200 rounded-xl p-2 space-y-0.5 shadow-sm">
      {[
        { id: 'dashboard', label: 'Dashboard', icon: FileText },
        { id: 'order_history', label: 'Pesanan Saya', icon: Truck },
        { id: 'loyalty_rewards', label: 'Rewards', icon: Gift },
        { id: 'edit_profile', label: 'Edit Profil', icon: Settings },
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => nav(tab.id)}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            currentSubView === tab.id
              ? 'bg-[#09090e] text-white'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span className="flex items-center gap-2">
            <tab.icon size={14} />
            {tab.label}
          </span>
          <ChevronRight size={12} className="opacity-50" />
        </button>
      ))}
    </nav>
  );

  const OrdersList = () => (
    <>
      {userOrders.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-200 rounded-lg">
          <p className="font-mono text-amber-600 text-sm mb-1 font-bold">Belum Ada Transaksi</p>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Belum ada pesanan terhubung dengan akun ini. Mulai belanja untuk mengumpulkan poin rewards!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {userOrders.map(order => (
            <div key={order.id} className="bg-slate-50 border border-slate-200/60 rounded-lg p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/40 pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono font-bold text-amber-600 uppercase">{order.id}</span>
                  <span className="text-[10px] font-mono text-slate-400">{order.date}</span>
                </div>
                <span
                  className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded-full ${
                    order.status === 'Pending'
                      ? 'bg-amber-50 text-amber-700 border border-amber-100'
                      : order.status === 'Paid'
                        ? 'bg-green-50 text-green-700 border border-green-100'
                        : order.status === 'Shipped'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              {order.items.map((it, idx) => (
                <div key={idx} className="flex justify-between items-center text-xs">
                  <span className="text-slate-600">
                    {it.name} ({it.selectedSize}) × {it.quantity}
                  </span>
                  <span className="font-mono text-slate-500">
                    Rp {(it.price * it.quantity).toLocaleString('id-ID')}
                  </span>
                </div>
              ))}
              <div className="bg-white border border-slate-200/60 p-3 rounded text-[11px] text-slate-600">
                <div className="font-bold text-slate-800 mb-1">
                  🚚 {order.courier.name} ({order.courier.service})
                </div>
                <div>Penerima: {order.shippingName}</div>
                <div className="truncate">{order.shippingAddress}</div>
              </div>
              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2 border-t border-slate-200/40 text-xs">
                <span className="font-bold text-slate-600">
                  Total: <span className="text-amber-600">Rp {order.total.toLocaleString('id-ID')}</span>
                  <span className="text-neutral-400 font-normal ml-2">
                    (+{Math.floor(order.total / 1000)} poin)
                  </span>
                </span>
                <div className="flex gap-2">
                  {order.status === 'Paid' && (
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, 'Shipped')}
                      className="py-1 px-3 bg-indigo-600 text-white text-[10px] font-bold rounded cursor-pointer"
                    >
                      Simulasi Kirim
                    </button>
                  )}
                  {order.status === 'Shipped' && (
                    <button
                      onClick={() => onUpdateOrderStatus(order.id, 'Delivered')}
                      className="py-1 px-3 bg-green-600 text-white text-[10px] font-bold rounded cursor-pointer"
                    >
                      Selesai
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  const RewardsPage = () => (
    <div className="space-y-8 animate-fade-in">
      {/* Points hero */}
      <div
        className="rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden border border-slate-800"
        style={{ background: `linear-gradient(135deg, #0a0a0a 0%, ${tier.color}33 100%)` }}
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-amber-400 mb-2">HypeMerch Loyalty</p>
            <div className="flex items-center gap-3 mb-2">
              <Crown size={28} className="text-amber-400" />
              <h2 className="text-2xl font-display font-bold uppercase">{tier.name}</h2>
            </div>
            <p className="text-4xl font-black font-mono text-amber-400">{points.toLocaleString('id-ID')}</p>
            <p className="text-xs text-neutral-400 mt-1">Total Poin HypeRewards</p>
          </div>
          {next && (
            <div className="lg:w-64 w-full">
              <div className="flex justify-between text-[10px] text-neutral-400 mb-1">
                <span>Menuju {next.name}</span>
                <span>{next.minPoints - points} poin lagi</span>
              </div>
              <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all"
                  style={{ width: `${progressToNext}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Tier cards */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
          <Trophy size={16} className="text-amber-600" />
          Level Member
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {REWARD_TIERS.map(t => {
            const active = t.id === tier.id;
            return (
              <div
                key={t.id}
                className={`rounded-xl p-4 border-2 transition-all ${
                  active ? 'border-amber-500 bg-amber-50 shadow-md' : 'border-slate-200 bg-white opacity-80'
                }`}
              >
                <div
                  className="w-8 h-8 rounded-full mb-2 flex items-center justify-center text-xs font-bold text-white"
                  style={{ backgroundColor: t.color }}
                >
                  {t.minPoints === 0 ? 'B' : t.minPoints >= 4000 ? 'P' : t.minPoints >= 1500 ? 'G' : 'S'}
                </div>
                <p className="font-bold text-sm text-slate-900">{t.name}</p>
                <p className="text-[10px] text-slate-500 font-mono">{t.minPoints}+ poin</p>
                <ul className="mt-3 space-y-1">
                  {t.perks.slice(0, 2).map((p, i) => (
                    <li key={i} className="text-[10px] text-slate-600 flex items-start gap-1">
                      <Star size={8} className="text-amber-500 shrink-0 mt-0.5" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* Earn rules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase text-slate-800 mb-4 flex items-center gap-2">
            <Zap size={16} className="text-amber-500" />
            Cara Mendapat Poin
          </h3>
          <ul className="space-y-3">
            {REWARD_EARN_RULES.map((r, i) => (
              <li key={i} className="flex justify-between items-center text-xs border-b border-slate-100 pb-2 last:border-0">
                <span className="text-slate-700 font-medium">{r.action}</span>
                <span className="font-mono font-bold text-amber-600">{r.points}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <h3 className="text-sm font-bold uppercase text-slate-800 mb-4 flex items-center gap-2">
            <Sparkles size={16} className="text-amber-500" />
            Tukar Poin
          </h3>
          {redeemMsg && (
            <div className="mb-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs rounded-lg">
              {redeemMsg}
            </div>
          )}
          <div className="space-y-2">
            {REWARD_REDEEM_ITEMS.map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-lg border border-slate-100"
              >
                <div>
                  <p className="text-xs font-bold text-slate-800">{item.title}</p>
                  <p className="text-[10px] font-mono text-amber-600">{item.cost} poin</p>
                </div>
                <button
                  onClick={() => handleRedeem(item.title, item.cost, item.code)}
                  disabled={points < item.cost}
                  className={`py-1.5 px-3 text-[10px] font-bold uppercase rounded cursor-pointer ${
                    points >= item.cost
                      ? 'bg-[#09090e] text-white hover:bg-slate-800'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  Redeem
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Current tier perks full */}
      <div className="bg-[#09090e] text-white rounded-xl p-6 border border-slate-800">
        <h3 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-4">
          Benefit Aktif — {tier.name}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {tier.perks.map((p, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-neutral-300">
              <CheckCircle2 size={14} className="text-green-500 shrink-0" />
              {p}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  if (!currentUser) {
    return (
      <div className="bg-[#f5f5f5] text-slate-800 py-16 px-4 min-h-screen flex items-center justify-center">
        <div className="bg-white shadow-sm border border-slate-200 rounded-xl p-8 max-w-md w-full space-y-6">
          {isForgotPasswordMode ? (
            isOtpMode ? (
              // 1. VERIFY OTP SCREEN
              <>
                <div className="text-center">
                  <span className="inline-block p-3 bg-amber-50 text-amber-600 rounded-full border border-amber-100 mb-3">
                    <LogIn size={26} />
                  </span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Verifikasi OTP</h2>
                  <p className="text-slate-500 text-xs mt-1 font-mono">
                    Masukkan kode OTP dan sandi baru Anda
                  </p>
                </div>
                
                {authError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded text-xs">{authError}</div>
                )}
                {successMessage && (
                  <div className="bg-green-50 border border-green-200 text-green-600 p-3 rounded text-xs">{successMessage}</div>
                )}

                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Email</label>
                    <input
                      disabled
                      type="email"
                      value={forgotEmail}
                      className="w-full border border-slate-200 bg-slate-100 text-slate-500 text-xs p-3 rounded focus:outline-none cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Kode OTP</label>
                    <input
                      required
                      type="text"
                      maxLength={6}
                      placeholder="Contoh: 123456"
                      value={otpCode}
                      onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none tracking-widest text-center font-bold text-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Sandi Baru</label>
                    <input
                      required
                      type="password"
                      placeholder="Minimal 6 karakter"
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Konfirmasi Sandi Baru</label>
                    <input
                      required
                      type="password"
                      placeholder="Ulangi sandi baru"
                      value={confirmNewPassword}
                      onChange={e => setConfirmNewPassword(e.target.value)}
                      className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isForgotLoading}
                    className="w-full py-3.5 bg-[#09090e] hover:bg-slate-800 text-white font-bold uppercase text-xs rounded-md cursor-pointer disabled:opacity-50"
                  >
                    {isForgotLoading ? 'Memproses...' : 'Reset Password →'}
                  </button>
                </form>

                <button
                  onClick={() => {
                    setIsForgotPasswordMode(false);
                    setIsOtpMode(false);
                    setAuthError(null);
                    setSuccessMessage(null);
                  }}
                  className="w-full text-xs text-slate-500 font-bold hover:underline cursor-pointer text-center"
                >
                  Batal & Kembali ke Login
                </button>
              </>
            ) : (
              // 2. FORGOT PASSWORD REQUEST EMAIL SCREEN
              <>
                <div className="text-center">
                  <span className="inline-block p-3 bg-amber-50 text-amber-600 rounded-full border border-amber-100 mb-3">
                    <LogIn size={26} />
                  </span>
                  <h2 className="text-2xl font-black uppercase tracking-tight">Lupa Sandi</h2>
                  <p className="text-slate-500 text-xs mt-1 font-mono">
                    Masukkan email untuk mengirim kode OTP
                  </p>
                </div>

                {authError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded text-xs">{authError}</div>
                )}
                {successMessage && (
                  <div className="bg-green-50 border border-green-200 text-green-600 p-3 rounded text-xs">{successMessage}</div>
                )}

                <form onSubmit={handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Email Anda</label>
                    <input
                      required
                      type="email"
                      placeholder="nama@email.com"
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isForgotLoading}
                    className="w-full py-3.5 bg-[#09090e] hover:bg-slate-800 text-white font-bold uppercase text-xs rounded-md cursor-pointer disabled:opacity-50"
                  >
                    {isForgotLoading ? 'Mengirim...' : 'Kirim Kode OTP →'}
                  </button>
                </form>

                <button
                  onClick={() => {
                    setIsForgotPasswordMode(false);
                    setAuthError(null);
                    setSuccessMessage(null);
                  }}
                  className="w-full text-xs text-slate-500 font-bold hover:underline cursor-pointer text-center"
                >
                  Kembali ke Login
                </button>
              </>
            )
          ) : (
            // 3. NORMAL LOGIN/REGISTER SCREEN
            <>
              <div className="text-center">
                <span className="inline-block p-3 bg-amber-50 text-amber-600 rounded-full border border-amber-100 mb-3">
                  {isRegisterMode ? <UserPlus size={26} /> : <LogIn size={26} />}
                </span>
                <h2 className="text-2xl font-black uppercase tracking-tight">
                  {isRegisterMode ? 'Gabung HypeMerch' : 'Masuk Member'}
                </h2>
                <p className="text-slate-500 text-xs mt-1 font-mono">
                  Kumpulkan poin rewards di setiap transaksi
                </p>
              </div>
              
              {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-600 p-3 rounded text-xs">{successMessage}</div>
              )}
              {authError && (
                <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded text-xs">{authError}</div>
              )}
              
              <form onSubmit={handleAuth} className="space-y-4">
                {isRegisterMode && (
                  <div>
                    <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Nama</label>
                    <input
                      required
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase mb-1.5 font-bold">Email</label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-mono text-slate-400 uppercase font-bold">Password</label>
                    {!isRegisterMode && (
                      <button
                        type="button"
                        onClick={() => {
                          setIsForgotPasswordMode(true);
                          setIsOtpMode(false);
                          setAuthError(null);
                          setSuccessMessage(null);
                          setForgotEmail(email);
                        }}
                        className="text-xs text-amber-600 font-bold hover:underline cursor-pointer"
                      >
                        Lupa Sandi?
                      </button>
                    )}
                  </div>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full border border-slate-200 text-xs p-3 rounded focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#09090e] hover:bg-slate-800 text-white font-bold uppercase text-xs rounded-md cursor-pointer"
                >
                  {isRegisterMode ? 'Daftar →' : 'Masuk →'}
                </button>
              </form>
              {!isRegisterMode && (
                <div className="bg-amber-50 border border-amber-100 p-3 rounded text-[11px] text-amber-800">
                  <strong>Demo:</strong> hakamfahmi6@gmail.com / password (akses admin)
                </div>
              )}
              <button
                onClick={() => {
                  setIsRegisterMode(!isRegisterMode);
                  setSuccessMessage(null);
                  setAuthError(null);
                }}
                className="w-full text-xs text-amber-600 font-bold hover:underline cursor-pointer"
              >
                {isRegisterMode ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f5f5f5] py-10 px-4 sm:px-6 lg:px-10 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <p className="text-[10px] uppercase tracking-[0.3em] text-amber-600 font-bold">Member Portal</p>
          <h1 className="font-display text-2xl lg:text-3xl font-bold uppercase text-slate-900 mt-1">
            Halo, {currentUser.name.split(' ')[0]}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-lg">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-bold text-sm text-slate-900 truncate">{currentUser.name}</p>
                  <p className="text-[10px] font-mono text-amber-600">{tier.name}</p>
                </div>
              </div>
              <div className="bg-slate-50 rounded-lg p-3 text-center border border-slate-100">
                <p className="text-xl font-black text-amber-600 font-mono">{points}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Poin Rewards</p>
              </div>
              <button
                onClick={() => nav('loyalty_rewards')}
                className="w-full mt-3 py-2 text-[10px] font-bold uppercase bg-amber-500 text-black rounded-lg hover:bg-amber-400 cursor-pointer"
              >
                Lihat Rewards →
              </button>
            </div>
            <AccountNav />
          </div>

          <div className="lg:col-span-9">
            {currentSubView === 'loyalty_rewards' && <RewardsPage />}

            {currentSubView === 'edit_profile' && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm animate-fade-in">
                <h2 className="text-lg font-bold uppercase mb-6 flex items-center gap-2">
                  <Settings size={18} className="text-amber-600" />
                  Edit Profil
                </h2>
                {isEditMode ? (
                  <form onSubmit={handleProfileSave} className="space-y-4 max-w-md">
                    <div>
                      <label className="text-xs font-mono text-slate-400 uppercase font-bold">Nama</label>
                      <input
                        required
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-sm rounded mt-1 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 uppercase font-bold">Telepon</label>
                      <input
                        required
                        value={editPhone}
                        onChange={e => setEditPhone(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-sm rounded mt-1 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-mono text-slate-400 uppercase font-bold">Alamat</label>
                      <textarea
                        required
                        rows={3}
                        value={editAddress}
                        onChange={e => setEditAddress(e.target.value)}
                        className="w-full border border-slate-200 p-2.5 text-sm rounded mt-1 resize-none focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setIsEditMode(false)} className="flex-1 py-2 border rounded text-xs cursor-pointer">
                        Batal
                      </button>
                      <button type="submit" className="flex-1 py-2 bg-[#09090e] text-white rounded text-xs font-bold cursor-pointer">
                        Simpan
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4 text-sm max-w-md">
                    <p>
                      <span className="text-slate-400 text-xs uppercase font-bold block">Email</span>
                      {currentUser.email}
                    </p>
                    <p>
                      <span className="text-slate-400 text-xs uppercase font-bold block">Telepon</span>
                      {currentUser.phone || '—'}
                    </p>
                    <p>
                      <span className="text-slate-400 text-xs uppercase font-bold block">Alamat</span>
                      {currentUser.address || '—'}
                    </p>
                    <button
                      onClick={startEditProfile}
                      className="py-2.5 px-4 bg-[#09090e] text-white text-xs font-bold uppercase rounded cursor-pointer"
                    >
                      Edit Data
                    </button>
                  </div>
                )}
              </div>
            )}

            {(currentSubView === 'dashboard' || currentSubView === 'order_history') && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm animate-fade-in">
                <h2 className="text-lg font-bold uppercase mb-6 flex items-center gap-2">
                  <FileText size={18} className="text-amber-600" />
                  {currentSubView === 'order_history' ? 'Riwayat Pesanan' : 'Dashboard Pesanan'}
                </h2>
                {currentSubView === 'dashboard' && userOrders.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { label: 'Total Order', val: userOrders.length },
                      { label: 'Delivered', val: userOrders.filter(o => o.status === 'Delivered').length },
                      { label: 'Poin Earned', val: points },
                    ].map((s, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-100 p-3 rounded-lg text-center">
                        <p className="text-lg font-black text-slate-900">{s.val}</p>
                        <p className="text-[10px] text-slate-500 uppercase">{s.label}</p>
                      </div>
                    ))}
                  </div>
                )}
                <OrdersList />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
