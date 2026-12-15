import React, { useState } from 'react';
import { EyeOff, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { BRAND_PRESETS, DEFAULT_BRAND } from '../data/catalog';
import type { BrandConfig, StoreViewMode } from '../types/store';

interface PitchCustomizerBarProps {
  brand: BrandConfig;
  viewMode: StoreViewMode;
  onViewModeChange: (mode: StoreViewMode) => void;
  onChange: (next: BrandConfig) => void;
}

const CURRENCIES = [
  { symbol: '₹', rate: 84, label: '₹ INR' },
  { symbol: '$', rate: 1, label: '$ USD' },
  { symbol: '£', rate: 0.79, label: '£ GBP' },
  { symbol: '€', rate: 0.92, label: '€ EUR' },
];

const ACCENTS = ['#C86D51', '#B85D6E', '#7A8B6E', '#B8893A'];

export const PitchCustomizerBar: React.FC<PitchCustomizerBarProps> = ({
  brand,
  viewMode,
  onViewModeChange,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  if (hidden) return null;

  return (
    <div className="fixed bottom-4 left-4 z-40">
      {open ? (
        <div className="w-[330px] sm:w-[360px] rounded-3xl bg-[#1F1511] text-[#FAF6F0] border border-[#E6BD63]/30 shadow-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#E6BD63]" />
              <span className="text-xs font-bold uppercase tracking-wider text-[#E6BD63]">
                Agency Pitch Customizer
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onChange(DEFAULT_BRAND)}
                title="Reset to default"
                className="p-1.5 rounded-full hover:bg-white/10 text-[#CFC0B4] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Minimize customizer"
                className="p-1.5 rounded-full hover:bg-white/10 text-[#CFC0B4] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-[11px] text-[#CFC0B4] leading-relaxed">
            Tailor this live storefront to your client&apos;s brand before or during a pitch
            meeting.
          </p>

          {/* Storefront Experience Version */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1.5">
              Demo Version to Pitch
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/8">
              <button
                type="button"
                onClick={() => onViewModeChange('simple')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  viewMode === 'simple'
                    ? 'bg-[#E6BD63] text-[#1F1511]'
                    : 'text-[#CFC0B4] hover:text-white'
                }`}
              >
                Simple Storefront
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('3d')}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                  viewMode === '3d'
                    ? 'bg-[#E6BD63] text-[#1F1511]'
                    : 'text-[#CFC0B4] hover:text-white'
                }`}
              >
                Interactive 3D
              </button>
            </div>
          </div>

          {/* Presets */}
          <div>
            <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1.5">
              Quick Brand Presets
            </label>
            <div className="flex flex-wrap gap-1.5">
              {BRAND_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange({ ...brand, ...preset.config })}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/18 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  {preset.config.name}
                </button>
              ))}
            </div>
          </div>

          {/* Live Brand Name & City */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1">
                Client Brand Name
              </label>
              <input
                type="text"
                value={brand.name}
                onChange={(e) => onChange({ ...brand, name: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white outline-none focus:border-[#E6BD63]"
              />
            </div>
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1">
                City / Market
              </label>
              <input
                type="text"
                value={brand.city}
                onChange={(e) => onChange({ ...brand, city: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs text-white outline-none focus:border-[#E6BD63]"
              />
            </div>
          </div>

          {/* Currency & Accent */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1">
                Currency
              </label>
              <div className="flex gap-1">
                {CURRENCIES.map((c) => (
                  <button
                    key={c.symbol}
                    type="button"
                    onClick={() =>
                      onChange({
                        ...brand,
                        currencySymbol: c.symbol,
                        currencyRate: c.rate,
                      })
                    }
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer ${
                      brand.currencySymbol === c.symbol
                        ? 'bg-[#E6BD63] text-[#1F1511]'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {c.symbol}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-wider text-[#A8968A] mb-1">
                Accent
              </label>
              <div className="flex gap-1.5">
                {ACCENTS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => onChange({ ...brand, accentHex: hex })}
                    aria-label={`Accent ${hex}`}
                    className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                      brand.accentHex === hex ? 'border-white scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Pitch Insights Toggle */}
          <label className="flex items-center justify-between pt-2 border-t border-white/10 cursor-pointer">
            <span className="text-xs text-[#E8DDD3]">
              Show ROI Pitch Callouts on Page
            </span>
            <input
              type="checkbox"
              checked={brand.showPitchInsights}
              onChange={(e) =>
                onChange({ ...brand, showPitchInsights: e.target.checked })
              }
              className="w-4 h-4 accent-[#E6BD63] cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => setHidden(true)}
            className="w-full py-1.5 text-[11px] text-[#A8968A] hover:text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <EyeOff className="w-3 h-3" />
            Hide pitch bar for clean client recording
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1F1511]/92 backdrop-blur-md text-[#FAF6F0] border border-[#E6BD63]/35 shadow-xl text-xs font-semibold hover:bg-[#1F1511] transition-all cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E6BD63]" />
          <span>Pitch Studio · Customize Brand</span>
        </button>
      )}
    </div>
  );
};
