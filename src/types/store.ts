export type CakeFlavorId =
  | 'berry-chantilly'
  | 'valrhona-dark'
  | 'pistachio-rose'
  | 'salted-caramel'
  | 'lemon-yuzu';

export type FrostingFinish =
  | 'velvet'
  | 'mirror-drip'
  | 'naked-rustic'
  | 'ombre-blush';

export type ToppingStyle =
  | 'berries'
  | 'gold-truffles'
  | 'macarons'
  | 'candles';

export type StandMaterial = 'marble' | 'walnut' | 'brass';

export interface Cake3DConfig {
  specialtyModel?: 'panda-oreo';
  flavor: CakeFlavorId;
  tiers: 1 | 2 | 3;
  finish: FrostingFinish;
  topping: ToppingStyle;
  stand: StandMaterial;
  plaqueText: string;
  exploded: boolean;
  autoRotate: boolean;
}

export type ProductCategory =
  | 'All'
  | 'Signature Cakes'
  | '3D Bespoke'
  | 'Pastries & Tarts'
  | 'Gift Boxes';

export interface Product {
  id: string;
  name: string;
  subtitle: string;
  category: Exclude<ProductCategory, 'All'>;
  basePriceUSD: number;
  rating: number;
  reviewsCount: number;
  image: string;
  badge?: string;
  tags: ('Eggless Option' | 'Gluten-Free' | 'Same-Day' | 'Bestseller')[];
  description: string;
  servings: string;
  weightOptions: { label: string; multiplier: number; serves: string }[];
  supports3D: boolean;
  default3DConfig: Cake3DConfig;
}

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  image: string;
  unitPriceUSD: number;
  quantity: number;
  sizeLabel: string;
  eggless: boolean;
  customConfig?: Cake3DConfig;
  giftNote?: string;
}

export type StoreViewMode = 'simple' | '3d';

export interface BrandConfig {
  name: string;
  tagline: string;
  city: string;
  currencySymbol: string;
  currencyRate: number;
  accentHex: string;
  phone: string;
  instagram: string;
  showPitchInsights: boolean;
}
