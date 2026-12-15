import type {
  BrandConfig,
  CakeFlavorId,
  FrostingFinish,
  Product,
  StandMaterial,
  ToppingStyle,
} from '../types/store';

export const DEFAULT_BRAND: BrandConfig = {
  name: 'Velvet & Crumb',
  tagline: 'Artisanal Patisserie & 3D Bespoke Cake Studio',
  city: 'Mumbai & Bengaluru',
  currencySymbol: '₹',
  currencyRate: 84,
  accentHex: '#C86D51',
  phone: '+91 98201 44580',
  instagram: '@velvetandcrumb.atelier',
  showPitchInsights: false,
};

export const BRAND_PRESETS: { label: string; config: Partial<BrandConfig> }[] = [
  {
    label: 'Velvet & Crumb (Default Luxury)',
    config: {
      name: 'Velvet & Crumb',
      tagline: 'Artisanal Patisserie & 3D Bespoke Cake Studio',
      city: 'Mumbai & Bengaluru',
      currencySymbol: '₹',
      currencyRate: 84,
      accentHex: '#C86D51',
    },
  },
  {
    label: 'Maison Éclair (Parisian Boutique)',
    config: {
      name: 'Maison Éclair',
      tagline: 'Haute Pâtisserie & Custom Celebration Tortes',
      city: 'New York · SoHo',
      currencySymbol: '$',
      currencyRate: 1,
      accentHex: '#B85D6E',
    },
  },
  {
    label: 'The Sugar Atelier (Modern Bakery)',
    config: {
      name: 'The Sugar Atelier',
      tagline: 'Handcrafted Celebration Cakes · Baked Fresh Daily',
      city: 'London · Chelsea',
      currencySymbol: '£',
      currencyRate: 0.79,
      accentHex: '#7A8B6E',
    },
  },
];

export interface FlavorMeta {
  id: CakeFlavorId;
  name: string;
  shortName: string;
  spongeColor: string;
  fillingColor: string;
  frostingColor: string;
  dripColor: string;
  swatchHex: string;
  notes: string;
  priceDeltaUSD: number;
}

export const CAKE_FLAVORS: Record<CakeFlavorId, FlavorMeta> = {
  'berry-chantilly': {
    id: 'berry-chantilly',
    name: 'Madagascar Vanilla & Berry Chantilly',
    shortName: 'Berry Chantilly',
    spongeColor: '#F3DFC1',
    fillingColor: '#A92846',
    frostingColor: '#FCF8F2',
    dripColor: '#B8294B',
    swatchHex: '#D85A72',
    notes: 'Light almond-vanilla sponge layered with wild raspberry compote & mascarpone whip',
    priceDeltaUSD: 0,
  },
  'valrhona-dark': {
    id: 'valrhona-dark',
    name: '70% Valrhona Dark Truffle',
    shortName: 'Valrhona Dark',
    spongeColor: '#3B231A',
    fillingColor: '#1E110C',
    frostingColor: '#4A2C21',
    dripColor: '#1A0D08',
    swatchHex: '#3B231A',
    notes: 'Single-origin dark chocolate sponge with silky espresso-infused Belgian ganache',
    priceDeltaUSD: 6,
  },
  'pistachio-rose': {
    id: 'pistachio-rose',
    name: 'Sicilian Pistachio & Damask Rose',
    shortName: 'Pistachio Rose',
    spongeColor: '#C5D1A8',
    fillingColor: '#D98E99',
    frostingColor: '#DCE4CB',
    dripColor: '#8CA070',
    swatchHex: '#8CA070',
    notes: 'Roasted Bronte pistachio crumb paired with rosewater buttercream & berry preserve',
    priceDeltaUSD: 8,
  },
  'salted-caramel': {
    id: 'salted-caramel',
    name: 'Salted Caramel & Spiced Biscoff',
    shortName: 'Salted Caramel',
    spongeColor: '#D6A46D',
    fillingColor: '#A96123',
    frostingColor: '#F2DFC8',
    dripColor: '#B86A22',
    swatchHex: '#C57933',
    notes: 'Brown-butter caramel sponge with sea-salt toffee core & speculoos praline crunch',
    priceDeltaUSD: 4,
  },
  'lemon-yuzu': {
    id: 'lemon-yuzu',
    name: 'Amalfi Lemon & Yuzu Curd',
    shortName: 'Lemon Yuzu',
    spongeColor: '#F7E7A9',
    fillingColor: '#F2C138',
    frostingColor: '#FFFDF5',
    dripColor: '#F0C84B',
    swatchHex: '#E5BC3B',
    notes: 'Zesty citrus sponge filled with bright Japanese yuzu curd & torched Swiss meringue',
    priceDeltaUSD: 4,
  },
};

export const FROSTING_FINISHES: {
  id: FrostingFinish;
  name: string;
  description: string;
  priceDeltaUSD: number;
}[] = [
  {
    id: 'mirror-drip',
    name: 'Artisan Glaze Drip',
    description: 'Smooth buttercream coat crowned with glossy hand-poured drip',
    priceDeltaUSD: 6,
  },
  {
    id: 'velvet',
    name: 'Silk Swiss Buttercream',
    description: 'Clean architectural edges with piped pearl trim',
    priceDeltaUSD: 0,
  },
  {
    id: 'naked-rustic',
    name: 'Naked Rustic Crumb',
    description: 'Semi-frosted artisanal finish showcasing golden sponge layers',
    priceDeltaUSD: 0,
  },
  {
    id: 'ombre-blush',
    name: 'Petal Ombré Swirl',
    description: 'Two-tone gradient buttercream with soft blush accents',
    priceDeltaUSD: 5,
  },
];

export const TOPPING_STYLES: {
  id: ToppingStyle;
  name: string;
  description: string;
  priceDeltaUSD: number;
}[] = [
  {
    id: 'berries',
    name: 'Orchard Berries & Mint',
    description: 'Fresh strawberries, wild blueberries & hand-picked mint',
    priceDeltaUSD: 5,
  },
  {
    id: 'gold-truffles',
    name: '24K Gold Leaf & Truffles',
    description: 'Edible gold accents, dark chocolate shards & hazelnut truffles',
    priceDeltaUSD: 9,
  },
  {
    id: 'macarons',
    name: 'Parisian Macaron Crown',
    description: 'Hand-piped French macarons & floral dust accents',
    priceDeltaUSD: 7,
  },
  {
    id: 'candles',
    name: 'Celebration Beeswax Candles',
    description: 'Sculptural striped candles with warm celebration glow',
    priceDeltaUSD: 4,
  },
];

export const STAND_MATERIALS: {
  id: StandMaterial;
  name: string;
  swatchHex: string;
}[] = [
  { id: 'marble', name: 'Carrara Marble', swatchHex: '#EAE5DF' },
  { id: 'brass', name: 'Brushed Brass', swatchHex: '#C9A255' },
  { id: 'walnut', name: 'Smoked Walnut', swatchHex: '#634330' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'berry-chantilly-royale',
    name: 'Berry Chantilly Royale',
    subtitle: 'Vanilla Bean · Wild Raspberry Drip',
    category: 'Signature Cakes',
    basePriceUSD: 42,
    rating: 4.9,
    reviewsCount: 184,
    image: '',
    badge: 'Bestseller',
    tags: ['Bestseller', 'Eggless Option', 'Same-Day'],
    description:
      'Our most-ordered celebration centerpiece: three whisper-soft Madagascar vanilla sponge layers filled with tart raspberry compote, wrapped in whipped mascarpone chantilly and finished with fresh orchard berries.',
    servings: '8–12 guests',
    weightOptions: [
      { label: '0.5 kg (6")', multiplier: 1, serves: '6–8 guests' },
      { label: '1.0 kg (8")', multiplier: 1.75, serves: '12–16 guests' },
      { label: '2.0 kg (2-Tier)', multiplier: 3.1, serves: '25–30 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'berry-chantilly',
      tiers: 2,
      finish: 'mirror-drip',
      topping: 'berries',
      stand: 'marble',
      plaqueText: 'Velvet & Crumb',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'valrhona-midnight-truffle',
    name: 'Valrhona Midnight Truffle',
    subtitle: '70% Guanaja · 24K Gold Leaf',
    category: 'Signature Cakes',
    basePriceUSD: 48,
    rating: 5.0,
    reviewsCount: 241,
    image: '',
    badge: 'Chef Signature',
    tags: ['Bestseller', 'Eggless Option', 'Same-Day'],
    description:
      'Crafted with single-origin 70% Valrhona Guanaja dark couverture, layered with espresso caramelised ganache, glossy mirror glaze drip, roasted Piedmont hazelnuts, and 24K edible gold leaf.',
    servings: '8–12 guests',
    weightOptions: [
      { label: '0.5 kg (6")', multiplier: 1, serves: '6–8 guests' },
      { label: '1.0 kg (8")', multiplier: 1.8, serves: '12–16 guests' },
      { label: '2.0 kg (2-Tier)', multiplier: 3.2, serves: '25–30 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'valrhona-dark',
      tiers: 2,
      finish: 'mirror-drip',
      topping: 'gold-truffles',
      stand: 'brass',
      plaqueText: 'Bonne Fête',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'pistachio-rose-atelier',
    name: 'Sicilian Pistachio & Rose',
    subtitle: 'Bronte Pistachio · French Macarons',
    category: '3D Bespoke',
    basePriceUSD: 52,
    rating: 4.9,
    reviewsCount: 129,
    image: '',
    badge: '3D Customizable',
    tags: ['Gluten-Free', 'Eggless Option'],
    description:
      'Delicate pistachio almond sponge infused with Damask rosewater, frosted in sage-green pistachio buttercream, and crowned with hand-piped Parisian macarons.',
    servings: '10–14 guests',
    weightOptions: [
      { label: '0.5 kg (6")', multiplier: 1, serves: '6–8 guests' },
      { label: '1.0 kg (8")', multiplier: 1.75, serves: '12–16 guests' },
      { label: '2.5 kg (3-Tier)', multiplier: 3.6, serves: '35–40 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'pistachio-rose',
      tiers: 2,
      finish: 'ombre-blush',
      topping: 'macarons',
      stand: 'brass',
      plaqueText: 'With Love',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'salted-caramel-biscoff',
    name: 'Salted Caramel & Biscoff Tower',
    subtitle: 'Sea-Salt Toffee · Speculoos Crunch',
    category: '3D Bespoke',
    basePriceUSD: 46,
    rating: 4.8,
    reviewsCount: 162,
    image: '',
    badge: 'Party Favorite',
    tags: ['Eggless Option', 'Same-Day'],
    description:
      'Caramelised brown-butter sponge layered with Fleur de Sel caramel core and speculoos buttercream, crowned with celebration candles or golden truffles.',
    servings: '10–12 guests',
    weightOptions: [
      { label: '0.5 kg (6")', multiplier: 1, serves: '6–8 guests' },
      { label: '1.0 kg (8")', multiplier: 1.75, serves: '12–16 guests' },
      { label: '2.0 kg (2-Tier)', multiplier: 3.0, serves: '24–28 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'salted-caramel',
      tiers: 2,
      finish: 'mirror-drip',
      topping: 'candles',
      stand: 'walnut',
      plaqueText: 'Happy Birthday',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'lemon-yuzu-meringue',
    name: 'Amalfi Lemon & Yuzu Crown',
    subtitle: 'Citrus Curd · Naked Rustic Finish',
    category: 'Signature Cakes',
    basePriceUSD: 44,
    rating: 4.9,
    reviewsCount: 97,
    image: '',
    badge: 'Summer Edit',
    tags: ['Same-Day', 'Gluten-Free'],
    description:
      'Bright, featherlight citrus sponge layered with tangy Japanese yuzu curd and silky Swiss meringue buttercream in a modern naked rustic silhouette.',
    servings: '8–10 guests',
    weightOptions: [
      { label: '0.5 kg (6")', multiplier: 1, serves: '6–8 guests' },
      { label: '1.0 kg (8")', multiplier: 1.75, serves: '12–16 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'lemon-yuzu',
      tiers: 1,
      finish: 'naked-rustic',
      topping: 'berries',
      stand: 'marble',
      plaqueText: 'Sunlit Joy',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'grand-wedding-torte',
    name: 'Grand Tiered Celebration Torte',
    subtitle: '3-Tier Architectural Centerpiece',
    category: '3D Bespoke',
    basePriceUSD: 118,
    rating: 5.0,
    reviewsCount: 64,
    image: '',
    badge: 'Weddings & Events',
    tags: ['Eggless Option'],
    description:
      'Designed for milestone anniversaries, weddings, and luxury brand launches. Three sculptural tiers customizable in flavor, finish, and personalized chocolate plaque.',
    servings: '35–45 guests',
    weightOptions: [
      { label: '3.0 kg (3-Tier)', multiplier: 1, serves: '35–40 guests' },
      { label: '5.0 kg (Grand)', multiplier: 1.55, serves: '55–65 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'berry-chantilly',
      tiers: 3,
      finish: 'velvet',
      topping: 'macarons',
      stand: 'marble',
      plaqueText: 'Forever & Always',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'parisian-macaron-coffret',
    name: 'Parisian Macaron & Tartlet Coffret',
    subtitle: '12-Piece Assorted Gift Box',
    category: 'Gift Boxes',
    basePriceUSD: 28,
    rating: 4.9,
    reviewsCount: 215,
    image: '',
    badge: 'Luxury Gifting',
    tags: ['Gluten-Free', 'Same-Day'],
    description:
      'Ribbon-tied keepsake box featuring pistachio rose, salted caramel, raspberry ganache, and dark chocolate macarons alongside mini fruit tartlets.',
    servings: 'Box of 12',
    weightOptions: [
      { label: 'Box of 12', multiplier: 1, serves: '12 pieces' },
      { label: 'Grand Box of 24', multiplier: 1.85, serves: '24 pieces' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'pistachio-rose',
      tiers: 1,
      finish: 'velvet',
      topping: 'macarons',
      stand: 'brass',
      plaqueText: 'Merci',
      exploded: false,
      autoRotate: true,
    },
  },
  {
    id: 'atelier-tasting-petite',
    name: 'Petite Tasting Trio & Berries',
    subtitle: 'Mini Celebration Cake · Serves 4',
    category: 'Pastries & Tarts',
    basePriceUSD: 24,
    rating: 4.8,
    reviewsCount: 148,
    image: '',
    tags: ['Eggless Option', 'Same-Day'],
    description:
      'Intimate single-tier miniature patisserie cake ideal for date nights, thank-you gifts, and tasting flights before ordering your bespoke tiered centerpiece.',
    servings: '3–4 guests',
    weightOptions: [
      { label: '350g Petite', multiplier: 1, serves: '3–4 guests' },
      { label: '500g Classic', multiplier: 1.4, serves: '6–8 guests' },
    ],
    supports3D: true,
    default3DConfig: {
      flavor: 'valrhona-dark',
      tiers: 1,
      finish: 'mirror-drip',
      topping: 'berries',
      stand: 'walnut',
      plaqueText: 'For You',
      exploded: false,
      autoRotate: true,
    },
  },
];

export const TESTIMONIALS = [
  {
    name: 'Ananya Mehta',
    occasion: '30th Birthday Centerpiece',
    quote:
      'Being able to spin the 3D cake, peek at the raspberry layers inside, and match the brass stand to our dinner table made ordering effortless. It arrived looking identical to the 3D preview!',
    rating: 5,
  },
  {
    name: 'Rohan & Kabir Kapoor',
    occasion: 'Engagement Soirée',
    quote:
      'We customized a 3-tier Pistachio & Rose cake right on our phones in five minutes. Guests were obsessed with both the aesthetics and the light sponge.',
    rating: 5,
  },
  {
    name: 'Studio Nord (Corporate)',
    occasion: 'Brand Launch · 80 Guests',
    quote:
      'Scheduled cold-chain delivery right on the dot, custom plaque typography, and zero back-and-forth WhatsApp confusion. Best bakery checkout experience we have used.',
    rating: 5,
  },
];
