import React, { useState } from 'react';
import { Box, Search, ShoppingBag, Menu, X } from 'lucide-react';
import type { BrandConfig, StoreViewMode } from '../types/store';

interface NavbarProps {
  brand: BrandConfig;
  viewMode: StoreViewMode;
  onViewModeChange: (mode: StoreViewMode) => void;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  brand,
  viewMode,
  onViewModeChange,
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
}) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: 'Collection', href: '#collection' },
    { label: viewMode === '3d' ? '3D Studio' : 'Custom Cake', href: '#studio-3d' },
    { label: 'Craftsmanship', href: '#craftsmanship' },
    { label: 'Events & Catering', href: '#catering' },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-[#FAF6F0]/88 border-b border-[#2A1C16]/10">
      {/* Top announcement strip */}
      <div className="bg-[#2A1C16] text-[#FAF6F0] text-xs py-1.5 px-4 text-center tracking-wide">
        <span>
          Handcrafted daily in {brand.city} · Same-day chilled delivery · Use code{' '}
          <strong className="text-[#E6BD63] font-semibold">WELCOME10</strong> for 10% off
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand mark */}
        <a href="#" className="flex items-center gap-2.5 group shrink-0">
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center text-white font-display text-lg font-semibold shadow-sm transition-transform group-hover:scale-105"
            style={{ backgroundColor: brand.accentHex }}
          >
            {brand.name.charAt(0).toUpperCase()}
          </span>
          <div className="leading-tight">
            <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#2A1C16]">
              {brand.name}
            </div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-[#7A6659] hidden sm:block">
              Artisanal Patisserie
            </div>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A382E]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#2A1C16] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-[#C86D51] hover:after:w-full after:transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {searchOpen ? (
            <div className="flex items-center bg-white border border-[#2A1C16]/15 rounded-full px-3 py-1.5 shadow-sm">
              <Search className="w-4 h-4 text-[#7A6659] mr-2 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  const col = document.getElementById('collection');
                  if (col && e.target.value.trim().length === 1) {
                    col.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                placeholder="Search cakes, flavors..."
                className="text-sm bg-transparent outline-none w-32 sm:w-44 text-[#2A1C16] placeholder:text-[#9D8B7E]"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setSearchOpen(false);
                }}
                aria-label="Close search"
                className="text-[#7A6659] hover:text-[#2A1C16] ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search menu"
              className="p-2 rounded-full hover:bg-[#2A1C16]/5 text-[#4A382E] transition-colors"
            >
              <Search className="w-4.5 h-4.5" />
            </button>
          )}

          {/* Simple / 3D Mode Switcher */}
          <div
            className="inline-flex items-center p-0.5 rounded-full bg-[#EFE7DC] border border-[#2A1C16]/12 text-[11px] font-semibold"
            role="group"
            aria-label="Storefront version"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('simple')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === 'simple'
                  ? 'bg-[#2A1C16] text-white shadow-xs'
                  : 'text-[#5C4A3E] hover:text-[#2A1C16]'
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('3d')}
              className={`inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                viewMode === '3d'
                  ? 'bg-[#2A1C16] text-white shadow-xs'
                  : 'text-[#5C4A3E] hover:text-[#2A1C16]'
              }`}
            >
              <Box className="w-3 h-3 text-[#C86D51]" />
              <span>3D</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-white text-xs sm:text-sm font-semibold shadow-sm hover:opacity-95 transition-all cursor-pointer"
            style={{ backgroundColor: '#2A1C16' }}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Bag</span>
            {cartCount > 0 && (
              <span
                className="min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center text-white"
                style={{ backgroundColor: brand.accentHex }}
              >
                {cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-2 rounded-full hover:bg-[#2A1C16]/5 text-[#2A1C16]"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#2A1C16]/10 bg-[#FAF6F0] px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-[#2A1C16] border-b border-[#2A1C16]/5 last:border-0"
            >
              {link.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
};
