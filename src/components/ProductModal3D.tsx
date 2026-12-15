import React, { useState } from 'react';
import {
  Check,
  Layers,
  RotateCw,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { BrandConfig, Product, StoreViewMode } from '../types/store';
import { formatMoney } from '../utils/formatPrice';
import { CakeCanvas3D } from './CakeCanvas3D';

interface ProductModal3DProps {
  product: Product;
  brand: BrandConfig;
  viewMode: StoreViewMode;
  snapshotSrc?: string;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    sizeLabel: string,
    unitPriceUSD: number,
    eggless: boolean,
    giftNote: string
  ) => void;
  onOpenInStudio: (product: Product) => void;
}

export const ProductModal3D: React.FC<ProductModal3DProps> = ({
  product,
  brand,
  viewMode,
  snapshotSrc,
  onClose,
  onAddToCart,
  onOpenInStudio,
}) => {
  const [selectedWeightIdx, setSelectedWeightIdx] = useState(0);
  const [eggless, setEggless] = useState(product.tags.includes('Eggless Option'));
  const [exploded, setExploded] = useState(false);
  const [giftNote, setGiftNote] = useState('');
  const [added, setAdded] = useState(false);

  const selectedWeight = product.weightOptions[selectedWeightIdx];
  const unitPriceUSD = product.basePriceUSD * selectedWeight.multiplier;

  const handleAdd = () => {
    onAddToCart(product, selectedWeight.label, unitPriceUSD, eggless, giftNote);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1410]/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-[#FAF6F0] rounded-[2rem] shadow-2xl border border-[#2A1C16]/15 overflow-hidden grid md:grid-cols-12 max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 flex items-center justify-center text-[#2A1C16] shadow-sm cursor-pointer"
        >
          <X className="w-4.5 h-4.5" />
        </button>

        {/* Left Visual Stage (Simple Photo OR Interactive 3D) */}
        <div className="md:col-span-6 relative bg-gradient-to-b from-[#F4ECE1] to-[#E5D5C3] min-h-[340px] md:min-h-[500px] flex items-center justify-center">
          {viewMode === '3d' ? (
            <>
              <div className="absolute top-4 left-4 right-14 z-10 flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/85 backdrop-blur-sm text-[11px] font-semibold text-[#2A1C16] border border-[#2A1C16]/10">
                  <RotateCw className="w-3 h-3 text-[#C86D51]" />
                  Interactive 360° 3D
                </span>
                <button
                  type="button"
                  onClick={() => setExploded((v) => !v)}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                    exploded
                      ? 'bg-[#2A1C16] text-white'
                      : 'bg-white/90 text-[#2A1C16] border border-[#2A1C16]/10 hover:bg-white'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  {exploded ? 'Collapse' : 'Explode Layers'}
                </button>
              </div>

              <CakeCanvas3D
                config={{
                  ...product.default3DConfig,
                  exploded,
                  autoRotate: true,
                }}
                cameraDistanceOffset={0.3}
              />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-8">
              {snapshotSrc && (
                <img
                  src={snapshotSrc}
                  alt={product.name}
                  className="max-h-[360px] w-full object-contain drop-shadow-2xl"
                />
              )}
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between space-y-5 bg-white">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pr-8">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C86D51]">
                {product.category}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2A1C16]">
                <Star className="w-3.5 h-3.5 fill-[#E6BD63] text-[#E6BD63]" />
                {product.rating} ({product.reviewsCount})
              </span>
            </div>

            <div>
              <h3 className="font-display text-3xl font-semibold text-[#2A1C16]">
                {product.name}
              </h3>
              <p className="text-sm text-[#7A6659] mt-0.5">{product.subtitle}</p>
            </div>

            <p className="text-sm text-[#5C4A3E] leading-relaxed">{product.description}</p>

            {/* Weight / Size Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-2">
                Select Weight &amp; Servings
              </label>
              <div className="grid grid-cols-3 gap-2">
                {product.weightOptions.map((opt, idx) => {
                  const active = idx === selectedWeightIdx;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedWeightIdx(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#2A1C16] bg-[#2A1C16] text-white'
                          : 'border-[#2A1C16]/12 hover:bg-[#FAF6F0] text-[#2A1C16]'
                      }`}
                    >
                      <div className="text-xs font-bold">{opt.label}</div>
                      <div
                        className={`text-[10px] mt-0.5 ${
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

            {/* Eggless Option */}
            {product.tags.includes('Eggless Option') && (
              <label className="flex items-center justify-between p-3 rounded-xl bg-[#FAF6F0] border border-[#2A1C16]/8 cursor-pointer">
                <span className="text-xs font-semibold text-[#2A1C16]">
                  Prepare 100% Eggless
                </span>
                <input
                  type="checkbox"
                  checked={eggless}
                  onChange={(e) => setEggless(e.target.checked)}
                  className="w-4 h-4 accent-[#7A8B6E] cursor-pointer"
                />
              </label>
            )}

            {/* Cake inscription */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#7A6659] mb-1.5">
                Complimentary Plaque Note (Optional)
              </label>
              <input
                type="text"
                maxLength={36}
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                placeholder="e.g. Happy Anniversary Maya & Dev"
                className="w-full px-3.5 py-2 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-[#2A1C16]/10 space-y-2.5">
            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-3.5 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              style={{ backgroundColor: added ? '#5E7452' : '#2A1C16' }}
            >
              {added ? (
                <>
                  <Check className="w-4 h-4" />
                  Added to Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  Add to Bag · {formatMoney(unitPriceUSD, brand)}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenInStudio(product);
                onClose();
              }}
              className="w-full py-2.5 rounded-xl border border-[#2A1C16]/15 text-xs font-semibold text-[#4A382E] hover:bg-[#FAF6F0] flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#C86D51]" />
              {viewMode === '3d'
                ? 'Customize Flavors & Toppings in 3D Studio'
                : 'Customize Flavors & Tiers'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
