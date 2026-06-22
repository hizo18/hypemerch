/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  ShoppingBag,
  User,
  ShieldCheck,
  Search,
  Menu,
  X,
  Heart,
  ChevronDown,
  Percent,
  Sparkles,
} from 'lucide-react';
import { User as UserType } from '../types';
import {
  SHOP_CATEGORIES,
  SHOP_FEATURED,
  ACCOUNT_LINKS,
  HELP_LINKS,
  PROMO_LINK,
} from '../config/navigation';

interface NavbarProps {
  currentView: string;
  currentSubView: string;
  setView: (view: string) => void;
  setSubView: (subView: string) => void;
  cartCount: number;
  wishlistCount: number;
  currentUser: UserType | null;
  isAdminReviewer?: boolean;
  setSearchQuery: (query: string) => void;
  searchQuery: string;
  onLogout: () => void;
}

type MenuId = 'shop' | 'account' | 'help' | null;

export default function Navbar({
  currentView,
  currentSubView,
  setView,
  setSubView,
  cartCount,
  wishlistCount,
  currentUser,
  isAdminReviewer = false,
  setSearchQuery,
  searchQuery,
  onLogout,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigate = (view: string, subView: string) => {
    setView(view);
    setSubView(subView);
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const goHome = () => {
    setView('catalog');
    setSubView('home');
    setSearchQuery('');
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (currentView !== 'catalog') {
      setView('catalog');
      setSubView('all_catalog');
    }
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setView('catalog');
    setSubView('all_catalog');
    setOpenMenu(null);
    setMobileMenuOpen(false);
  };

  const toggleMenu = (id: MenuId) => {
    setOpenMenu(prev => (prev === id ? null : id));
  };

  const isShopActive =
    currentView === 'catalog' &&
    ['home', 'all_catalog', 'cat_tees', 'cat_hoodies', 'cat_sneakers', 'cat_headwear', 'cat_accessories', 'new_arrivals', 'flash_sale', 'brands', 'compare', 'wishlist', 'promo_hub'].includes(
      currentSubView
    );

  const NavDropdown = ({
    id,
    label,
    active,
    children,
  }: {
    id: MenuId;
    label: string;
    active: boolean;
    children: React.ReactNode;
  }) => (
    <div className="relative">
      <button
        onClick={() => toggleMenu(id)}
        className={`flex items-center gap-1 py-2 px-1 text-sm font-medium tracking-wide transition-colors cursor-pointer border-b-2 ${
          active || openMenu === id
            ? 'text-white border-white'
            : 'text-neutral-400 border-transparent hover:text-white'
        }`}
      >
        {label}
        <ChevronDown
          size={14}
          className={`transition-transform ${openMenu === id ? 'rotate-180' : ''}`}
        />
      </button>
      {openMenu === id && (
        <div className="absolute left-0 top-full pt-3 z-50 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 bg-[#111111]/98 border-b border-white/10 backdrop-blur-xl"
    >
      {/* Promo strip */}
      <div className="bg-amber-500 text-black text-center py-1.5 px-4">
        <button
          onClick={() => navigate(PROMO_LINK.view, PROMO_LINK.id)}
          className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em] hover:underline cursor-pointer"
        >
          Kode HYPE50 — diskon 50% hari ini · Gratis ongkir min. Rp 500.000
        </button>
      </div>

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between h-16 lg:h-[4.25rem] gap-4">
          {/* Logo */}
          <button
            onClick={goHome}
            className="shrink-0 text-xl lg:text-2xl font-display font-bold tracking-[0.15em] text-white hover:opacity-90 cursor-pointer"
            id="nav-logo"
          >
            HYPE<span className="text-amber-400">MERCH</span>
          </button>

          {/* Desktop nav — Nike-style text links + dropdowns */}
          <nav className="hidden lg:flex items-center gap-8 flex-1 justify-center">
            <button
              onClick={goHome}
              className={`text-sm font-medium tracking-wide border-b-2 py-2 px-1 transition-colors cursor-pointer ${
                currentView === 'catalog' && currentSubView === 'home'
                  ? 'text-white border-white'
                  : 'text-neutral-400 border-transparent hover:text-white'
              }`}
            >
              Beranda
            </button>

            <NavDropdown id="shop" label="Belanja" active={isShopActive}>
              <div className="w-[520px] bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl overflow-hidden">
                <div className="grid grid-cols-2 divide-x divide-white/10">
                  <div className="p-5">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-3">
                      Kategori
                    </p>
                    <ul className="space-y-0.5">
                      {SHOP_CATEGORIES.map(link => (
                        <li key={link.id}>
                          <button
                            onClick={() => navigate(link.view, link.id)}
                            className="w-full text-left py-2 px-2 rounded-md text-sm text-neutral-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer group"
                          >
                            <span className="font-medium">{link.label}</span>
                            {link.description && (
                              <span className="block text-[11px] text-neutral-500 group-hover:text-neutral-400">
                                {link.description}
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-5 bg-[#141414]">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 mb-3">
                      Sorotan
                    </p>
                    <ul className="space-y-0.5">
                      {SHOP_FEATURED.map(link => (
                        <li key={link.id}>
                          <button
                            onClick={() => navigate(link.view, link.id)}
                            className="w-full text-left py-2 px-2 rounded-md text-sm text-neutral-200 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                          >
                            {link.label}
                          </button>
                        </li>
                      ))}
                      <li>
                        <button
                          onClick={() => navigate(PROMO_LINK.view, PROMO_LINK.id)}
                          className="w-full text-left py-2 px-2 rounded-md text-sm text-amber-400 hover:bg-amber-500/10 transition-colors cursor-pointer flex items-center gap-2"
                        >
                          <Percent size={14} />
                          {PROMO_LINK.label}
                        </button>
                      </li>
                    </ul>
                    <button
                      onClick={() => navigate('catalog', 'flash_sale')}
                      className="mt-4 w-full py-3 bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider rounded cursor-pointer transition-colors"
                    >
                      Flash Sale →
                    </button>
                  </div>
                </div>
              </div>
            </NavDropdown>

            <button
              onClick={() => navigate('catalog', 'new_arrivals')}
              className={`text-sm font-medium tracking-wide border-b-2 py-2 px-1 transition-colors cursor-pointer ${
                currentSubView === 'new_arrivals'
                  ? 'text-white border-white'
                  : 'text-neutral-400 border-transparent hover:text-white'
              }`}
            >
              Baru
            </button>

            <button
              onClick={() => navigate('catalog', 'flash_sale')}
              className={`text-sm font-medium tracking-wide border-b-2 py-2 px-1 transition-colors cursor-pointer ${
                currentSubView === 'flash_sale'
                  ? 'text-white border-white'
                  : 'text-neutral-400 border-transparent hover:text-white'
              }`}
            >
              Sale
            </button>

            <NavDropdown
              id="help"
              label="Bantuan"
              active={currentView === 'support'}
            >
              <div className="w-56 bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl p-2">
                {HELP_LINKS.map(link => (
                  <button
                    key={link.id}
                    onClick={() => navigate(link.view, link.id)}
                    className="w-full text-left py-2.5 px-3 rounded-md text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                ))}
              </div>
            </NavDropdown>

            {currentUser?.isAdmin && (
              <button
                onClick={() => navigate('admin', 'overview')}
                className={`text-sm font-medium tracking-wide border-b-2 py-2 px-1 transition-colors cursor-pointer flex items-center gap-1 ${
                  currentView === 'admin'
                    ? 'text-amber-400 border-amber-400'
                    : 'text-amber-500/80 border-transparent hover:text-amber-400'
                }`}
              >
                <ShieldCheck size={14} />
                Admin
              </button>
            )}
          </nav>

          {/* Utilities */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative hidden md:block"
              aria-label="Pencarian produk"
            >
              <label htmlFor="navbar-search-desktop" className="sr-only">
                Cari produk
              </label>
              <input
                id="navbar-search-desktop"
                name="q"
                type="search"
                placeholder="Cari..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="w-36 lg:w-44 pl-9 pr-8 py-2 bg-white/5 border border-white/10 rounded-full text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-white/30 transition-all"
              />
              <Search className="absolute left-3 top-2.5 text-neutral-500 pointer-events-none" size={14} />
              <button
                type="submit"
                className="absolute right-2 top-1.5 p-1 text-neutral-500 hover:text-white transition-colors cursor-pointer"
                aria-label="Jalankan pencarian"
              >
                <Search size={14} />
              </button>
            </form>

            <button
              onClick={() => navigate('catalog', 'wishlist')}
              className={`relative p-2.5 rounded-full transition-all cursor-pointer ${
                currentSubView === 'wishlist'
                  ? 'bg-white/15 text-white'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
              title="Wishlist"
            >
              <Heart size={18} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 text-[9px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            <div className="relative hidden lg:block">
              <button
                onClick={() => toggleMenu('account')}
                className={`p-2.5 rounded-full transition-all cursor-pointer ${
                  currentView === 'account' || openMenu === 'account'
                    ? 'bg-white/15 text-white'
                    : 'text-neutral-400 hover:text-white hover:bg-white/10'
                }`}
                title="Akun"
              >
                <User size={18} />
              </button>
              {openMenu === 'account' && (
                <div className="absolute right-0 top-full pt-3 z-50 w-52 animate-fade-in">
                  <div className="bg-[#1a1a1a] border border-white/10 rounded-lg shadow-2xl p-2">
                    {currentUser && (
                      <p className="px-3 py-2 text-xs text-neutral-400 border-b border-white/10 mb-1 truncate">
                        Hai, <span className="text-white font-medium">{currentUser.name}</span>
                      </p>
                    )}
                    {currentUser ? (
                      ACCOUNT_LINKS.map(link => (
                        <button
                          key={link.id}
                          onClick={() => navigate(link.view, link.id)}
                          className="w-full text-left py-2.5 px-3 rounded-md text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
                        >
                          {link.label}
                        </button>
                      ))
                    ) : (
                      <>
                        <button
                          onClick={() => navigate('account', 'login')}
                          className="w-full text-left py-2.5 px-3 rounded-md text-sm text-white hover:bg-white/10 cursor-pointer font-medium"
                        >
                          Masuk
                        </button>
                        <button
                          onClick={() => navigate('account', 'register')}
                          className="w-full text-left py-2.5 px-3 rounded-md text-sm text-neutral-400 hover:bg-white/10 hover:text-white cursor-pointer"
                        >
                          Daftar
                        </button>
                      </>
                    )}
                    {currentUser && (
                      <button
                        onClick={() => {
                          onLogout();
                          setOpenMenu(null);
                        }}
                        className="w-full text-left py-2.5 px-3 mt-1 rounded-md text-sm text-red-400 hover:bg-red-500/10 cursor-pointer border-t border-white/10"
                      >
                        Keluar
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                if (isAdminReviewer) return;
                setView('cart');
              }}
              disabled={isAdminReviewer}
              className={`relative p-2.5 rounded-full transition-all ${
                isAdminReviewer
                  ? 'opacity-30 cursor-not-allowed'
                  : 'cursor-pointer'
              } ${
                currentView === 'cart'
                  ? 'bg-white text-black'
                  : 'text-neutral-400 hover:text-white hover:bg-white/10'
              }`}
              title={isAdminReviewer ? 'Keranjang dinonaktifkan (mode admin)' : 'Keranjang'}
              id="cart-nav-btn"
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && !isAdminReviewer && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 text-[9px] font-bold bg-amber-500 text-black rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 lg:hidden text-neutral-400 hover:text-white cursor-pointer"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-white/10 bg-[#111111] px-4 py-5 max-h-[80vh] overflow-y-auto animate-fade-in">
          <form
            role="search"
            onSubmit={handleSearchSubmit}
            className="relative mb-4"
            aria-label="Pencarian produk mobile"
          >
            <label htmlFor="navbar-search-mobile" className="sr-only">
              Cari produk
            </label>
            <input
              id="navbar-search-mobile"
              name="q"
              type="search"
              placeholder="Cari produk..."
              value={searchQuery}
              onChange={handleSearchChange}
              className="w-full pl-10 pr-12 py-3 bg-white/5 border border-white/10 rounded-full text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-white/30"
            />
            <Search className="absolute left-3.5 top-3.5 text-neutral-500 pointer-events-none" size={16} />
            <button
              type="submit"
              className="absolute right-2 top-2 p-2 text-amber-400 hover:text-amber-300 transition-colors cursor-pointer font-mono text-[10px] font-bold uppercase"
            >
              Cari
            </button>
          </form>

          <div className="space-y-1 mb-4">
            <button onClick={goHome} className="w-full text-left py-3 text-sm font-medium text-white border-b border-white/10 cursor-pointer">
              Beranda
            </button>
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 pt-3 pb-1">Belanja</p>
            {SHOP_CATEGORIES.map(link => (
              <button
                key={link.id}
                onClick={() => navigate(link.view, link.id)}
                className="w-full text-left py-2.5 text-sm text-neutral-300 hover:text-white cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 pt-3 pb-1">Sorotan</p>
            {SHOP_FEATURED.map(link => (
              <button
                key={link.id}
                onClick={() => navigate(link.view, link.id)}
                className="w-full text-left py-2.5 text-sm text-neutral-300 hover:text-white cursor-pointer"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => navigate(PROMO_LINK.view, PROMO_LINK.id)}
              className="w-full text-left py-2.5 text-sm text-amber-400 flex items-center gap-2 cursor-pointer"
            >
              <Sparkles size={14} />
              {PROMO_LINK.label}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-4">
            <button
              onClick={() => navigate('catalog', 'wishlist')}
              className="py-3 bg-white/5 rounded-lg text-sm text-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Heart size={16} />
              Wishlist {wishlistCount > 0 && `(${wishlistCount})`}
            </button>
            <button
              onClick={() => navigate('account', currentUser ? 'dashboard' : 'login')}
              className="py-3 bg-white/5 rounded-lg text-sm text-neutral-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <User size={16} />
              {currentUser ? 'Akun' : 'Masuk'}
            </button>
          </div>

          <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500 pb-1">Bantuan</p>
          {HELP_LINKS.slice(0, 4).map(link => (
            <button
              key={link.id}
              onClick={() => navigate(link.view, link.id)}
              className="w-full text-left py-2.5 text-sm text-neutral-400 hover:text-white cursor-pointer"
            >
              {link.label}
            </button>
          ))}

          {currentUser?.isAdmin && (
            <button
              onClick={() => navigate('admin', 'overview')}
              className="w-full mt-4 py-3 border border-amber-500/30 text-amber-400 text-sm font-medium rounded-lg cursor-pointer"
            >
              Admin Panel
            </button>
          )}

          {currentUser && (
            <button
              onClick={() => {
                onLogout();
                setMobileMenuOpen(false);
              }}
              className="w-full mt-3 py-3 text-sm text-red-400 cursor-pointer"
            >
              Keluar
            </button>
          )}
        </div>
      )}
    </header>
  );
}
