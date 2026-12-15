import React, { useMemo, useState } from 'react';
import { Box, Check, Eye, Plus, Sparkles, Star } from 'lucide-react';
import { PRODUCTS } from '../data/catalog';
import type { BrandConfig, Product, ProductCategory, StoreViewMode } from '../types/store';
import { formatMoney } from '../utils/formatPrice';

interface ProductCatalogProps {
  brand: BrandConfig;
  viewMode: StoreViewMode;
  searchQuery: string;
  snapshots: Record<string, string>;
  onInspect3D: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onCustomizeInStudio: (product: Product) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  brand,
  viewMode,
  searchQuery,
  snapshots,
  onInspect3D,
  onQuickAdd,
  onCustomizeInStudio,
}) => {
  const [category, setCategory] = useState<ProductCategory>('All');
  const [onlyEggless, setOnlyEggless] = useState(false);
  const [onlySameDay, setOnlySameDay] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  const categories: ProductCategory[] = [
    'All',
    'Signature Cakes',
    '3D Bespoke',
    'Pastries & Tarts',
    'Gift Boxes',
  ];

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (onlyEggless && !p.tags.includes('Eggless Option')) return false;
      if (onlySameDay && !p.tags.includes('Same-Day')) return false;
      if (
        q &&
        !`${p.name} ${p.subtitle} ${p.description} ${p.category}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, onlyEggless, onlySameDay, searchQuery]);

  const handleQuickAdd = (product: Product) => {
    onQuickAdd(product);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <section id="collection" className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C86D51] mb-2">
            Baked Fresh Daily
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#2A1C16]">
            Signature Patisserie Menu
          </h2>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2A1C16] text-white shadow-sm'
                    : 'bg-white border border-[#2A1C16]/12 text-[#4A382E] hover:bg-[#F3ECE2]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dietary quick toggles */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-[#2A1C16]/10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#7A6659] mr-1">Filter:</span>
          <button
            type="button"
            onClick={() => setOnlyEggless((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              onlyEggless
                ? 'bg-[#7A8B6E] text-white border-[#7A8B6E]'
                : 'bg-white border-[#2A1C16]/12 text-[#4A382E] hover:bg-[#FAF6F0]'
            }`}
          >
            Eggless Available
          </button>
          <button
            type="button"
            onClick={() => setOnlySameDay((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
              onlySameDay
                ? 'bg-[#C86D51] text-white border-[#C86D51]'
                : 'bg-white border-[#2A1C16]/12 text-[#4A382E] hover:bg-[#FAF6F0]'
            }`}
          >
            Same-Day Delivery
          </button>
        </div>

        <div className="text-xs text-[#7A6659]">
          Showing <strong className="text-[#2A1C16]">{filtered.length}</strong> creations
          {searchQuery.trim() && (
            <span>
              {' '}
              for &ldquo;<strong className="text-[#2A1C16]">{searchQuery}</strong>&rdquo;
            </span>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#2A1C16]/10">
          <p className="font-display text-2xl text-[#2A1C16] mb-2">
            No cakes match those filters
          </p>
          <p className="text-sm text-[#7A6659] mb-4">
            Try clearing a filter or design your own in our 3D Studio.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setOnlyEggless(false);
              setOnlySameDay(false);
            }}
            className="px-5 py-2.5 rounded-full bg-[#2A1C16] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => {
            const imgSrc = snapshots[product.id] || product.image;
            const isAdded = addedId === product.id;

            return (
              <article
                key={product.id}
                className="group bg-white rounded-[1.75rem] border border-[#2A1C16]/10 overflow-hidden shadow-xs hover:shadow-xl hover:shadow-[#2A1C16]/8 transition-all duration-300 flex flex-col"
              >
                {/* Visual Thumbnail */}
                <div
                  onClick={() => onInspect3D(product)}
                  className="relative aspect-square bg-gradient-to-b from-[#F8F3EC] to-[#EDE2D4] overflow-hidden cursor-pointer flex items-center justify-center p-3"
                >
                  {product.badge && (
                    <span className="absolute top-3.5 left-3.5 z-10 px-2.5 py-1 rounded-full bg-[#2A1C16]/90 text-[#FAF6F0] text-[10px] font-semibold tracking-wide">
                      {product.badge}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect3D(product);
                    }}
                    className="absolute top-3.5 right-3.5 z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 hover:bg-white border border-[#2A1C16]/10 text-[10px] font-bold text-[#2A1C16] shadow-xs transition-transform group-hover:scale-105 cursor-pointer"
                  >
                    {viewMode === '3d' ? (
                      <>
                        <Box className="w-3 h-3 text-[#C86D51]" />
                        3D
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3 text-[#C86D51]" />
                        View
                      </>
                    )}
                  </button>

                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={product.name}
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-md"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#E5D6C5] animate-pulse" />
                  )}

                  {/* Hover quick-customize pill */}
                  <div className="absolute inset-x-3 bottom-3 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-200 flex justify-center">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm text-[11px] font-semibold text-[#2A1C16] shadow-md border border-[#2A1C16]/10">
                      <Sparkles className="w-3 h-3 text-[#C86D51]" />
                      {viewMode === '3d' ? 'Click to Spin in 3D' : 'Quick View & Order'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-[#7A6659] mb-1">
                      <span>{product.servings}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#2A1C16]">
                        <Star className="w-3 h-3 fill-[#E6BD63] text-[#E6BD63]" />
                        {product.rating}
                      </span>
                    </div>

                    <h3
                      onClick={() => onInspect3D(product)}
                      className="font-display text-xl font-semibold text-[#2A1C16] leading-snug cursor-pointer hover:text-[#C86D51] transition-colors"
                    >
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#7A6659] mt-0.5">{product.subtitle}</p>
                  </div>

                  <div className="pt-3 border-t border-[#2A1C16]/8 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-[10px] text-[#8E7A6C] uppercase tracking-wider">
                        From
                      </div>
                      <div className="font-display text-xl font-bold text-[#2A1C16]">
                        {formatMoney(product.basePriceUSD, brand)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onCustomizeInStudio(product)}
                        title="Customize in 3D Studio"
                        className="p-2.5 rounded-full border border-[#2A1C16]/12 hover:bg-[#FAF6F0] text-[#4A382E] transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#C86D51]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-white text-xs font-semibold transition-all cursor-pointer shadow-xs"
                        style={{ backgroundColor: isAdded ? '#5E7452' : '#2A1C16' }}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
