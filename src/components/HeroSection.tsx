import React, { useState } from 'react';
import {
  ArrowRight,
  Box,
  Layers,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import { CAKE_FLAVORS } from '../data/catalog';
import type { BrandConfig, Cake3DConfig, CakeFlavorId, StoreViewMode } from '../types/store';
import { CakeCanvas3D } from './CakeCanvas3D';

interface HeroSectionProps {
  brand: BrandConfig;
  viewMode: StoreViewMode;
  snapshots: Record<string, string>;
  onSwitchMode: (mode: StoreViewMode) => void;
}

const FLAVOR_TO_PRODUCT_ID: Record<CakeFlavorId, string> = {
  'berry-chantilly': 'berry-chantilly-royale',
  'valrhona-dark': 'valrhona-midnight-truffle',
  'pistachio-rose': 'pistachio-rose-atelier',
  'salted-caramel': 'salted-caramel-biscoff',
  'lemon-yuzu': 'lemon-yuzu-meringue',
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  brand,
  viewMode,
  snapshots,
  onSwitchMode,
}) => {
  const [heroCake, setHeroCake] = useState<Cake3DConfig>({
    flavor: 'berry-chantilly',
    tiers: 2,
    finish: 'mirror-drip',
    topping: 'berries',
    stand: 'marble',
    plaqueText: brand.name,
    exploded: false,
    autoRotate: true,
  });

  // Keep plaque synced with brand name if user edits it in pitch drawer
  const activeConfig: Cake3DConfig = {
    ...heroCake,
    plaqueText: heroCake.plaqueText === 'Velvet & Crumb' ? brand.name : heroCake.plaqueText,
  };

  const quickFlavors: CakeFlavorId[] = [
    'berry-chantilly',
    'valrhona-dark',
    'pistachio-rose',
    'salted-caramel',
  ];

  const simpleHeroProductId = FLAVOR_TO_PRODUCT_ID[heroCake.flavor];
  const simpleHeroImage = snapshots[simpleHeroProductId];
  const activeFlavorMeta = CAKE_FLAVORS[heroCake.flavor];

  return (
    <section className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24">
      {/* Soft warm radial backdrops */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{ backgroundColor: brand.accentHex }}
      />
      <div className="pointer-events-none absolute bottom-0 -left-24 w-[420px] h-[420px] rounded-full bg-[#E6BD63]/20 blur-3xl" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Copy */}
        <div className="lg:col-span-6 space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#2A1C16]/10 shadow-xs text-xs font-medium text-[#5A463A]">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: brand.accentHex }}
            />
            <span>{brand.tagline}</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.06] tracking-tight text-[#2A1C16]">
            {viewMode === '3d' ? (
              <>
                Artisanal cakes,{' '}
                <span className="italic font-medium" style={{ color: brand.accentHex }}>
                  sculpted in 3D
                </span>{' '}
                before we bake.
              </>
            ) : (
              <>
                Artisanal cakes,{' '}
                <span className="italic font-medium" style={{ color: brand.accentHex }}>
                  handcrafted fresh
                </span>{' '}
                for every celebration.
              </>
            )}
          </h1>

          <p className="text-base sm:text-lg text-[#5C4A3E] max-w-xl leading-relaxed">
            {viewMode === '3d'
              ? `Every sponge, compote, mirror glaze, and handwritten chocolate plaque—previewed in interactive 360° 3D and delivered chilled across ${brand.city} within hours.`
              : `Small-batch celebration cakes, Belgian couverture truffles, and custom plaques—baked daily and delivered chilled across ${brand.city} within hours.`}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <a
              href="#studio-3d"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-white text-sm font-semibold shadow-lg shadow-[#2A1C16]/15 hover:translate-y-[-1px] transition-all"
              style={{ backgroundColor: brand.accentHex }}
            >
              <Sparkles className="w-4 h-4" />
              {viewMode === '3d' ? 'Design Your Cake in 3D' : 'Build a Custom Cake'}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="#collection"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white border border-[#2A1C16]/15 text-[#2A1C16] text-sm font-semibold hover:bg-[#F5EFE6] transition-colors"
            >
              Browse Signature Menu
            </a>
          </div>

          {/* Pitch Insight Callout (only shown if toggled on in Pitch Drawer) */}
          {brand.showPitchInsights && (
            <div className="rounded-2xl bg-[#2A1C16] text-[#FAF6F0] p-4 text-xs leading-relaxed shadow-md border border-[#E6BD63]/30">
              <div className="font-semibold text-[#E6BD63] uppercase tracking-wider mb-1">
                Agency Pitch Insight · Hero Conversion
              </div>
              Interactive 3D hero stage captures visitor attention in under 2 seconds, reducing
              WhatsApp custom-order friction and increasing custom-tier cart values by up to 38%.
            </div>
          )}

          {/* Trust strip */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#2A1C16]/10 max-w-lg">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
              <div>
                <div className="text-xs font-semibold text-[#2A1C16]">2-Hr Chilled</div>
                <div className="text-[11px] text-[#7A6659]">Insulated vans</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-[#C86D51]" />
              <div>
                <div className="text-xs font-semibold text-[#2A1C16]">Eggless Ready</div>
                <div className="text-[11px] text-[#7A6659]">100% pure couverture</div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Star className="w-4 h-4 mt-0.5 shrink-0 fill-[#E6BD63] text-[#E6BD63]" />
              <div>
                <div className="text-xs font-semibold text-[#2A1C16]">4.9 / 5 Rating</div>
                <div className="text-[11px] text-[#7A6659]">2,400+ celebrations</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Showcase (Simple Studio Showcase OR Live 3D Stage) */}
        <div className="lg:col-span-6 relative">
          <div className="relative rounded-[2rem] bg-gradient-to-b from-[#F5EDE3] via-[#EFE4D6] to-[#E6D6C4] border border-[#2A1C16]/10 shadow-2xl shadow-[#2A1C16]/10 overflow-hidden h-[430px] sm:h-[520px]">
            {viewMode === '3d' ? (
              <>
                {/* Top floating HUD badge */}
                <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
                  <div className="pointer-events-auto inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#2A1C16]/10 text-xs font-medium text-[#2A1C16] shadow-xs">
                    <RotateCw className="w-3.5 h-3.5 text-[#C86D51]" />
                    <span>Drag to rotate · Scroll to zoom</span>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setHeroCake((prev) => ({ ...prev, exploded: !prev.exploded }))
                    }
                    className={`pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all shadow-xs cursor-pointer ${
                      heroCake.exploded
                        ? 'bg-[#2A1C16] text-white'
                        : 'bg-white/90 text-[#2A1C16] hover:bg-white border border-[#2A1C16]/10'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {heroCake.exploded ? 'Collapse Layers' : 'Peek Inside'}
                  </button>
                </div>

                {/* 3D Canvas */}
                <CakeCanvas3D config={activeConfig} />
              </>
            ) : (
              <>
                {/* Simple Editorial Showcase */}
                <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-[#2A1C16]/10 text-xs font-semibold text-[#2A1C16] shadow-xs">
                    <Star className="w-3.5 h-3.5 fill-[#E6BD63] text-[#E6BD63]" />
                    {activeFlavorMeta.shortName}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSwitchMode('3d')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 text-xs font-semibold text-[#2A1C16] shadow-xs cursor-pointer transition-all"
                  >
                    <Box className="w-3.5 h-3.5 text-[#C86D51]" />
                    Switch to 3D View
                  </button>
                </div>

                <div className="w-full h-full flex items-center justify-center p-8 pb-20">
                  {simpleHeroImage && (
                    <img
                      src={simpleHeroImage}
                      alt={activeFlavorMeta.name}
                      className="max-h-full max-w-full object-contain drop-shadow-2xl transition-all duration-300"
                    />
                  )}
                </div>
              </>
            )}

            {/* Bottom floating flavor switcher */}
            <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 bg-white/85 backdrop-blur-md border border-[#2A1C16]/10 rounded-2xl p-2.5 shadow-sm">
              <div className="flex items-center gap-1.5 flex-wrap">
                {quickFlavors.map((fid) => {
                  const f = CAKE_FLAVORS[fid];
                  const active = heroCake.flavor === fid;
                  return (
                    <button
                      key={fid}
                      type="button"
                      onClick={() =>
                        setHeroCake((prev) => ({
                          ...prev,
                          tiers: 2,
                          flavor: fid,
                          topping:
                            fid === 'valrhona-dark'
                              ? 'gold-truffles'
                              : fid === 'pistachio-rose'
                              ? 'macarons'
                              : fid === 'salted-caramel'
                              ? 'candles'
                              : 'berries',
                          stand: fid === 'valrhona-dark' ? 'brass' : 'marble',
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-[#2A1C16] text-white shadow-xs'
                          : 'hover:bg-[#2A1C16]/5 text-[#4A382E]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-white/60"
                        style={{ backgroundColor: f.swatchHex }}
                      />
                      <span>{f.shortName}</span>
                    </button>
                  );
                })}
              </div>

              <a
                href="#studio-3d"
                className="text-xs font-semibold text-[#C86D51] hover:underline px-2 shrink-0"
              >
                Full Studio →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
