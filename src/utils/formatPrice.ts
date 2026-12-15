import type { BrandConfig, Cake3DConfig } from '../types/store';
import { CAKE_FLAVORS, FROSTING_FINISHES, TOPPING_STYLES } from '../data/catalog';

export function formatMoney(amountUSD: number, brand: BrandConfig): string {
  const converted = amountUSD * brand.currencyRate;
  if (brand.currencySymbol === '₹') {
    const rounded = Math.round(converted / 10) * 10;
    return `₹${rounded.toLocaleString('en-IN')}`;
  }
  return `${brand.currencySymbol}${Math.round(converted).toLocaleString('en-US')}`;
}

export function calculateCustomCakePriceUSD(config: Cake3DConfig): number {
  const baseByTier = config.tiers === 1 ? 42 : config.tiers === 2 ? 78 : 124;
  const flavorDelta = CAKE_FLAVORS[config.flavor].priceDeltaUSD;
  const finishDelta =
    FROSTING_FINISHES.find((f) => f.id === config.finish)?.priceDeltaUSD ?? 0;
  const toppingDelta =
    TOPPING_STYLES.find((t) => t.id === config.topping)?.priceDeltaUSD ?? 0;
  return baseByTier + flavorDelta + finishDelta + toppingDelta;
}
