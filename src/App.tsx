import { useEffect, useMemo, useState } from 'react';
import { BrandSections } from './components/BrandSections';
import { CakeStudio3D } from './components/CakeStudio3D';
import { CartDrawer } from './components/CartDrawer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PitchCustomizerBar } from './components/PitchCustomizerBar';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductModal3D } from './components/ProductModal3D';
import { CAKE_FLAVORS, DEFAULT_BRAND, PRODUCTS } from './data/catalog';
import { renderCatalogSnapshots } from './three/snapshotRenderer';
import type {
  BrandConfig,
  Cake3DConfig,
  CartItem,
  Product,
  StoreViewMode,
} from './types/store';

export function App() {
  const [brand, setBrand] = useState<BrandConfig>(DEFAULT_BRAND);
  const [viewMode, setViewMode] = useState<StoreViewMode>('simple');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [inspectedProduct, setInspectedProduct] = useState<Product | null>(null);
  const snapshots = useMemo(() => renderCatalogSnapshots(PRODUCTS), []);

  const [studioConfig, setStudioConfig] = useState<Cake3DConfig>({
    flavor: 'valrhona-dark',
    tiers: 2,
    finish: 'mirror-drip',
    topping: 'gold-truffles',
    stand: 'brass',
    plaqueText: 'Happy Birthday',
    exploded: false,
    autoRotate: true,
  });

  // Update document title dynamically when pitching a custom brand name
  useEffect(() => {
    document.title = `${brand.name} — ${brand.tagline}`;
  }, [brand.name, brand.tagline]);

  const handleQuickAdd = (product: Product) => {
    const defaultSize = product.weightOptions[0];
    const unitPriceUSD = product.basePriceUSD * defaultSize.multiplier;
    const itemId = `${product.id}-${defaultSize.label}-std`;

    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: product.name,
          image: product.image || snapshots[product.id] || '',
          unitPriceUSD,
          quantity: 1,
          sizeLabel: defaultSize.label,
          eggless: false,
        },
      ];
    });
  };

  const handleModalAdd = (
    product: Product,
    sizeLabel: string,
    unitPriceUSD: number,
    eggless: boolean,
    giftNote: string
  ) => {
    const itemId = `${product.id}-${sizeLabel}-${eggless ? 'eggless' : 'std'}-${giftNote}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: itemId,
          productId: product.id,
          name: product.name,
          image: product.image || snapshots[product.id] || '',
          unitPriceUSD,
          quantity: 1,
          sizeLabel,
          eggless,
          giftNote: giftNote.trim() || undefined,
        },
      ];
    });
  };

  const handleAddCustomToCart = (
    config: Cake3DConfig,
    eggless: boolean,
    priceUSD: number
  ) => {
    const flavorName = CAKE_FLAVORS[config.flavor].shortName;
    const sizeLabel =
      config.tiers === 1
        ? '1 Tier · 6"'
        : config.tiers === 2
        ? '2 Tiers · 8"'
        : '3 Tiers · Grand';

    const itemId = `custom-${Date.now()}`;
    const fallbackProductId =
      config.flavor === 'berry-chantilly'
        ? 'berry-chantilly-royale'
        : config.flavor === 'valrhona-dark'
        ? 'valrhona-midnight-truffle'
        : config.flavor === 'pistachio-rose'
        ? 'pistachio-rose-atelier'
        : config.flavor === 'salted-caramel'
        ? 'salted-caramel-biscoff'
        : 'lemon-yuzu-meringue';
    setCart((prev) => [
      ...prev,
      {
        id: itemId,
        productId: 'custom-3d-cake',
        name: `Bespoke 3D ${flavorName}`,
        image: snapshots[fallbackProductId] || '',
        unitPriceUSD: priceUSD,
        quantity: 1,
        sizeLabel,
        eggless,
        customConfig: { ...config },
      },
    ]);
    setCartOpen(true);
  };

  const handleCustomizeInStudio = (product: Product) => {
    setStudioConfig({
      ...product.default3DConfig,
      exploded: false,
      autoRotate: true,
    });
    const el = document.getElementById('studio-3d');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const cartCount = cart.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#2A1C16]">
      <Navbar
        brand={brand}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        cartCount={cartCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          brand={brand}
          viewMode={viewMode}
          snapshots={snapshots}
          onSwitchMode={setViewMode}
        />

        <ProductCatalog
          brand={brand}
          viewMode={viewMode}
          searchQuery={searchQuery}
          snapshots={snapshots}
          onInspect3D={(product) => setInspectedProduct(product)}
          onQuickAdd={handleQuickAdd}
          onCustomizeInStudio={handleCustomizeInStudio}
        />

        <CakeStudio3D
          brand={brand}
          viewMode={viewMode}
          snapshots={snapshots}
          config={studioConfig}
          onSwitchMode={setViewMode}
          onChange={setStudioConfig}
          onAddCustomToCart={handleAddCustomToCart}
        />

        <BrandSections brand={brand} />
      </main>

      {inspectedProduct && (
        <ProductModal3D
          product={inspectedProduct}
          brand={brand}
          viewMode={viewMode}
          snapshotSrc={snapshots[inspectedProduct.id]}
          onClose={() => setInspectedProduct(null)}
          onAddToCart={handleModalAdd}
          onOpenInStudio={handleCustomizeInStudio}
        />
      )}

      <CartDrawer
        open={cartOpen}
        brand={brand}
        items={cart}
        onClose={() => setCartOpen(false)}
        onUpdateQty={(id, delta) =>
          setCart((prev) =>
            prev
              .map((item) =>
                item.id === id
                  ? { ...item, quantity: item.quantity + delta }
                  : item
              )
              .filter((item) => item.quantity > 0)
          )
        }
        onRemoveItem={(id) =>
          setCart((prev) => prev.filter((item) => item.id !== id))
        }
        onClearCart={() => setCart([])}
      />

      <PitchCustomizerBar
        brand={brand}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onChange={setBrand}
      />
    </div>
  );
}

export default App;
