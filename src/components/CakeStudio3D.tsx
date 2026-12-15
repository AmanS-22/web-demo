import React, { useState } from 'react';
import {
  Box,
  Check,
  Flame,
  Layers,
  Pause,
  Play,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import {
  CAKE_FLAVORS,
  FROSTING_FINISHES,
  STAND_MATERIALS,
  TOPPING_STYLES,
} from '../data/catalog';
import type {
  BrandConfig,
  Cake3DConfig,
  CakeFlavorId,
  StoreViewMode,
} from '../types/store';
import { calculateCustomCakePriceUSD, formatMoney } from '../utils/formatPrice';
import { CakeCanvas3D } from './CakeCanvas3D';

interface CakeStudio3DProps {
  brand: BrandConfig;
  viewMode: StoreViewMode;
  snapshots: Record<string, string>;
  config: Cake3DConfig;
  onSwitchMode: (mode: StoreViewMode) => void;
  onChange: (next: Cake3DConfig) => void;
  onAddCustomToCart: (config: Cake3DConfig, eggless: boolean, priceUSD: number) => void;
}

const FLAVOR_TO_PRODUCT_ID: Record<CakeFlavorId, string> = {
  'berry-chantilly': 'berry-chantilly-royale',
  'valrhona-dark': 'valrhona-midnight-truffle',
  'pistachio-rose': 'pistachio-rose-atelier',
  'salted-caramel': 'salted-caramel-biscoff',
  'lemon-yuzu': 'lemon-yuzu-meringue',
};

export const CakeStudio3D: React.FC<CakeStudio3DProps> = ({
  brand,
  viewMode,
  snapshots,
  config,
  onSwitchMode,
  onChange,
  onAddCustomToCart,
}) => {
  const [eggless, setEggless] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [justAdded, setJustAdded] = useState(false);

  const priceUSD = calculateCustomCakePriceUSD(config);
  const activeFlavor = CAKE_FLAVORS[config.flavor];
  const previewProductId =
    config.tiers === 3 ? 'grand-wedding-torte' : FLAVOR_TO_PRODUCT_ID[config.flavor];
  const simplePreviewImg = snapshots[previewProductId];

  const handleAdd = () => {
    onAddCustomToCart(config, eggless, priceUSD);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1800);
  };

  const tierOptions: { tiers: 1 | 2 | 3; label: string; serves: string }[] = [
    { tiers: 1, label: '1 Tier · 6"', serves: '6–8 guests' },
    { tiers: 2, label: '2 Tiers · 8"', serves: '16–20 guests' },
    { tiers: 3, label: '3 Tiers · Grand', serves: '35–45 guests' },
  ];

  return (
    <section id="studio-3d" className="py-16 sm:py-24 bg-[#F3ECE2] border-y border-[#2A1C16]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C86D51] mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              {viewMode === '3d'
                ? 'Interactive 3D Patisserie Atelier'
                : 'Bespoke Celebration Order Builder'}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#2A1C16]">
              {viewMode === '3d' ? 'Sculpt Your Bespoke Cake' : 'Design Your Custom Cake'}
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#5C4A3E] max-w-md">
            {viewMode === '3d'
              ? 'Customize tiers, sponge, frosting finish, toppings, and chocolate plaque lettering. Toggle Exploded View to inspect internal compote and sponge layers.'
              : 'Choose your preferred size, sponge flavor, frosting finish, toppings, and plaque inscription for same-day or scheduled chilled delivery.'}
          </p>
        </div>

        {brand.showPitchInsights && (
          <div className="mb-8 rounded-2xl bg-[#2A1C16] text-[#FAF6F0] px-5 py-3.5 text-xs flex flex-wrap items-center justify-between gap-3 border border-[#E6BD63]/30">
            <div>
              <span className="font-semibold text-[#E6BD63] uppercase tracking-wider mr-2">
                Agency Pitch Note:
              </span>
              This real-time 3D configurator replaces messy custom-order DMs with automated,
              error-free custom SKUs and dynamic pricing.
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left: Preview Stage (Simple Clean Preview OR Live 3D Stage) */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="relative rounded-[2rem] bg-gradient-to-b from-[#FAF6F0] via-[#F2E8DC] to-[#E6D7C7] border border-[#2A1C16]/12 shadow-xl overflow-hidden h-[440px] sm:h-[580px]">
              {viewMode === '3d' ? (
                <>
                  {/* Top Controls Bar */}
                  <div className="absolute top-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onChange({ ...config, exploded: !config.exploded })}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all shadow-sm cursor-pointer ${
                          config.exploded
                            ? 'bg-[#2A1C16] text-white'
                            : 'bg-white/90 text-[#2A1C16] hover:bg-white border border-[#2A1C16]/10'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        {config.exploded ? 'Collapse Layers' : 'Exploded Layer View'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onChange({ ...config, autoRotate: !config.autoRotate })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 text-xs font-medium text-[#2A1C16] shadow-sm cursor-pointer"
                      >
                        {config.autoRotate ? (
                          <>
                            <Pause className="w-3.5 h-3.5 text-[#C86D51]" />
                            <span>Pause Spin</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 text-[#C86D51]" />
                            <span>Auto Spin</span>
                          </>
                        )}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setResetSignal((s) => s + 1)}
                      title="Reset camera angle"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 text-xs font-medium text-[#2A1C16] shadow-sm cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Reset View</span>
                    </button>
                  </div>

                  {/* Live 3D Viewport */}
                  <CakeCanvas3D config={config} resetSignal={resetSignal} />
                </>
              ) : (
                <>
                  <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 border border-[#2A1C16]/10 text-xs font-semibold text-[#2A1C16] shadow-xs">
                      Studio Order Preview
                    </span>
                    <button
                      type="button"
                      onClick={() => onSwitchMode('3d')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 text-xs font-semibold text-[#2A1C16] shadow-xs cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5 text-[#C86D51]" />
                      Open Interactive 3D
                    </button>
                  </div>

                  <div className="w-full h-full flex flex-col items-center justify-center p-10 pb-28">
                    {simplePreviewImg && (
                      <img
                        src={simplePreviewImg}
                        alt={activeFlavor.name}
                        className="max-h-[340px] w-full object-contain drop-shadow-2xl transition-all duration-300"
                      />
                    )}
                    {config.plaqueText.trim() && (
                      <div className="mt-2 px-5 py-1.5 rounded-lg bg-[#261712] text-[#F3DFC1] border border-[#D4A853]/70 font-display italic text-base shadow-md">
                        &ldquo;{config.plaqueText}&rdquo;
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Bottom Live Spec Card */}
              <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 bg-white/88 backdrop-blur-md border border-[#2A1C16]/10 rounded-2xl px-4 py-3 shadow-sm">
                <div>
                  <div className="text-[11px] uppercase tracking-wider text-[#7A6659] font-semibold">
                    Live Specification
                  </div>
                  <div className="text-sm font-semibold text-[#2A1C16]">
                    {config.tiers}-Tier {activeFlavor.shortName} ·{' '}
                    {FROSTING_FINISHES.find((f) => f.id === config.finish)?.name}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] text-[#7A6659]">Estimated Total</div>
                  <div className="font-display text-2xl font-bold text-[#2A1C16]">
                    {formatMoney(priceUSD, brand)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Configurator Controls */}
          <div className="lg:col-span-5 bg-white rounded-[2rem] border border-[#2A1C16]/10 shadow-lg p-5 sm:p-7 space-y-6">
            {/* 1. Tiers */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2.5">
                1. Silhouette &amp; Tiers
              </label>
              <div className="grid grid-cols-3 gap-2">
                {tierOptions.map((opt) => {
                  const active = config.tiers === opt.tiers;
                  return (
                    <button
                      key={opt.tiers}
                      type="button"
                      onClick={() => onChange({ ...config, tiers: opt.tiers })}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#2A1C16] bg-[#2A1C16] text-white shadow-sm'
                          : 'border-[#2A1C16]/12 bg-[#FAF6F0]/70 hover:bg-[#FAF6F0] text-[#2A1C16]'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div
                        className={`text-[11px] mt-0.5 ${
                          active ? 'text-[#E6BD63]' : 'text-[#7A6659]'
                        }`}
                      >
                        {opt.serves}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Flavor */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2.5">
                2. Sponge &amp; Compote Flavor
              </label>
              <div className="grid grid-cols-5 gap-2 mb-2.5">
                {(Object.keys(CAKE_FLAVORS) as CakeFlavorId[]).map((fid) => {
                  const f = CAKE_FLAVORS[fid];
                  const active = config.flavor === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() => onChange({ ...config, flavor: fid })}
                      className={`flex flex-col items-center p-2 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#2A1C16] bg-[#FAF6F0] ring-2 ring-[#2A1C16]/15'
                          : 'border-[#2A1C16]/10 hover:border-[#2A1C16]/30'
                      }`}
                    >
                      <span
                        className="w-7 h-7 rounded-full border border-black/10 shadow-inner mb-1.5"
                        style={{ backgroundColor: f.swatchHex }}
                      />
                      <span className="text-[10px] font-semibold text-center leading-tight text-[#2A1C16]">
                        {f.shortName}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#6B574B] bg-[#FAF6F0] rounded-xl px-3 py-2 border border-[#2A1C16]/5">
                <strong className="text-[#2A1C16]">{activeFlavor.name}:</strong>{' '}
                {activeFlavor.notes}
              </p>
            </div>

            {/* 3. Frosting Finish */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2.5">
                3. Frosting Finish
              </label>
              <div className="grid grid-cols-2 gap-2">
                {FROSTING_FINISHES.map((fin) => {
                  const active = config.finish === fin.id;
                  return (
                    <button
                      key={fin.id}
                      type="button"
                      onClick={() => onChange({ ...config, finish: fin.id })}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#C86D51] bg-[#C86D51]/8 ring-1 ring-[#C86D51]'
                          : 'border-[#2A1C16]/12 hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#2A1C16] flex items-center justify-between">
                        <span>{fin.name}</span>
                        {fin.priceDeltaUSD > 0 && (
                          <span className="text-[10px] text-[#C86D51]">
                            +{formatMoney(fin.priceDeltaUSD, brand)}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#7A6659] mt-0.5 line-clamp-2">
                        {fin.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Crown Toppings */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2.5">
                4. Crown Garnish
              </label>
              <div className="grid grid-cols-2 gap-2">
                {TOPPING_STYLES.map((top) => {
                  const active = config.topping === top.id;
                  return (
                    <button
                      key={top.id}
                      type="button"
                      onClick={() => onChange({ ...config, topping: top.id })}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#C86D51] bg-[#C86D51]/8 ring-1 ring-[#C86D51]'
                          : 'border-[#2A1C16]/12 hover:bg-[#FAF6F0]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#2A1C16] flex items-center justify-between gap-1">
                        <span className="flex items-center gap-1">
                          {top.id === 'candles' && (
                            <Flame className="w-3 h-3 text-amber-500 shrink-0" />
                          )}
                          {top.name}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#7A6659] mt-0.5 line-clamp-1">
                        +{formatMoney(top.priceDeltaUSD, brand)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Stand & Plaque */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2">
                  5. Presentation Stand
                </label>
                <div className="flex gap-2">
                  {STAND_MATERIALS.map((st) => {
                    const active = config.stand === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => onChange({ ...config, stand: st.id })}
                        title={st.name}
                        className={`flex-1 py-2 px-2 rounded-xl border text-[11px] font-medium flex flex-col items-center gap-1 cursor-pointer transition-all ${
                          active
                            ? 'border-[#2A1C16] bg-[#FAF6F0] font-semibold'
                            : 'border-[#2A1C16]/12 hover:bg-[#FAF6F0]'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-black/15"
                          style={{ backgroundColor: st.swatchHex }}
                        />
                        <span className="truncate max-w-full">{st.name.split(' ')[1] || st.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2">
                  6. 3D Plaque Inscription
                </label>
                <input
                  type="text"
                  maxLength={22}
                  value={config.plaqueText}
                  onChange={(e) => onChange({ ...config, plaqueText: e.target.value })}
                  placeholder="e.g. Happy Birthday"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 bg-[#FAF6F0]/60 text-sm text-[#2A1C16] outline-none focus:border-[#C86D51] focus:bg-white transition-colors"
                />
              </div>
            </div>

            {/* Eggless toggle + Add to Bag */}
            <div className="pt-2 border-t border-[#2A1C16]/10 space-y-3">
              <label className="flex items-center justify-between cursor-pointer select-none">
                <div>
                  <div className="text-sm font-semibold text-[#2A1C16]">
                    100% Eggless Preparation
                  </div>
                  <div className="text-xs text-[#7A6659]">
                    Crafted with organic aquafaba &amp; cultured cream
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={eggless}
                  onClick={() => setEggless((v) => !v)}
                  className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                    eggless ? 'bg-[#7A8B6E]' : 'bg-[#D6CBC0]'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                      eggless ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </label>

              <button
                type="button"
                onClick={handleAdd}
                className="w-full py-4 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#2A1C16]/15 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer"
                style={{ backgroundColor: justAdded ? '#5E7452' : '#2A1C16' }}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" />
                    Added Custom 3D Cake to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add Custom Cake to Bag · {formatMoney(priceUSD, brand)}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
