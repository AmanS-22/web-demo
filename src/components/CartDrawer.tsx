import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { CAKE_FLAVORS } from '../data/catalog';
import type { BrandConfig, CartItem } from '../types/store';
import { formatMoney } from '../utils/formatPrice';

interface CartDrawerProps {
  open: boolean;
  brand: BrandConfig;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  brand,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) => {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState('12:00 PM – 3:00 PM');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [orderRef, setOrderRef] = useState('');

  if (!open) return null;

  const subtotalUSD = items.reduce((sum, it) => sum + it.unitPriceUSD * it.quantity, 0);
  const discountUSD = promoApplied ? subtotalUSD * 0.1 : 0;
  const deliveryUSD = subtotalUSD >= 55 || items.length === 0 ? 0 : 4;
  const totalUSD = Math.max(0, subtotalUSD - discountUSD + deliveryUSD);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'WELCOME10') {
      setPromoApplied(true);
    }
  };

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const ref = `VC-${Math.floor(100000 + Math.random() * 900000)}`;
    setOrderRef(ref);
    setStep('confirmed');
    onClearCart();
  };

  const handleClose = () => {
    if (step === 'confirmed') setStep('bag');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E1410]/55 backdrop-blur-xs"
      onClick={handleClose}
    >
      <aside
        className="w-full max-w-md bg-[#FAF6F0] h-full shadow-2xl flex flex-col border-l border-[#2A1C16]/12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#2A1C16]/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C86D51]" />
            <h2 className="font-display text-2xl font-semibold text-[#2A1C16]">
              {step === 'confirmed'
                ? 'Order Confirmed'
                : step === 'checkout'
                ? 'Delivery Details'
                : 'Your Patisserie Bag'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="p-2 rounded-full hover:bg-[#FAF6F0] text-[#4A382E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {step === 'confirmed' ? (
            <div className="bg-white rounded-3xl p-7 border border-[#2A1C16]/10 text-center space-y-4 shadow-xs my-6">
              <div className="w-14 h-14 rounded-full bg-[#7A8B6E]/15 text-[#5E7452] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#C86D51] font-bold">
                Baked Fresh · Demo Order
              </div>
              <h3 className="font-display text-3xl font-semibold text-[#2A1C16]">
                Thank you{customerName ? `, ${customerName}` : ''}!
              </h3>
              <p className="text-sm text-[#5C4A3E] leading-relaxed">
                Order <strong className="text-[#2A1C16]">{orderRef}</strong> has been
                scheduled with {brand.name} for{' '}
                <strong className="text-[#2A1C16]">{deliveryDate}</strong> ({timeSlot}).
              </p>
              <div className="p-3.5 rounded-2xl bg-[#FAF6F0] text-xs text-[#6B574B] border border-[#2A1C16]/8">
                In a live store deployment, this step triggers instant WhatsApp/SMS tracking
                and kitchen prep tickets automatically.
              </div>
              <button
                type="button"
                onClick={() => {
                  setStep('bag');
                  onClose();
                }}
                className="w-full py-3.5 rounded-xl bg-[#2A1C16] text-white text-sm font-semibold cursor-pointer"
              >
                Continue Exploring Storefront
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white border border-[#2A1C16]/10 flex items-center justify-center mx-auto text-[#C86D51]">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="font-display text-2xl text-[#2A1C16]">Your bag is empty</h3>
              <p className="text-sm text-[#7A6659] max-w-xs mx-auto">
                Add a signature cake from our menu or sculpt a custom 3D centerpiece.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 px-6 py-2.5 rounded-full bg-[#2A1C16] text-white text-xs font-semibold cursor-pointer"
              >
                Browse Cakes
              </button>
            </div>
          ) : step === 'bag' ? (
            <>
              {/* Cart Items */}
              <div className="space-y-3.5">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-4 border border-[#2A1C16]/10 shadow-2xs flex gap-3.5"
                  >
                    <div className="w-18 h-18 rounded-xl bg-[#F4ECE1] shrink-0 overflow-hidden flex items-center justify-center p-1">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="font-display text-xl font-bold text-[#C86D51]">
                          3D
                        </span>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display text-lg font-semibold text-[#2A1C16] leading-tight truncate">
                          {item.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label="Remove item"
                          className="text-[#9D8B7E] hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-xs text-[#7A6659] mt-0.5 flex flex-wrap gap-1.5">
                        <span>{item.sizeLabel}</span>
                        {item.eggless && (
                          <span className="px-1.5 py-0.2 bg-[#7A8B6E]/15 text-[#5E7452] rounded font-medium">
                            Eggless
                          </span>
                        )}
                      </div>

                      {item.customConfig && (
                        <div className="text-[11px] text-[#6B574B] mt-1 bg-[#FAF6F0] px-2 py-1 rounded-lg">
                          3D Spec: {item.customConfig.tiers}-Tier{' '}
                          {CAKE_FLAVORS[item.customConfig.flavor].shortName} · Plaque: &ldquo;
                          {item.customConfig.plaqueText || 'None'}&rdquo;
                        </div>
                      )}

                      {item.giftNote && (
                        <div className="text-[11px] italic text-[#7A6659] mt-1">
                          Note: &ldquo;{item.giftNote}&rdquo;
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#2A1C16]/15 rounded-full bg-[#FAF6F0]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            className="p-1.5 text-[#4A382E] hover:text-[#2A1C16] cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-bold text-[#2A1C16]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            className="p-1.5 text-[#4A382E] hover:text-[#2A1C16] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-sm font-bold text-[#2A1C16]">
                          {formatMoney(item.unitPriceUSD * item.quantity, brand)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 bg-white border border-[#2A1C16]/12 rounded-xl px-3 py-2">
                  <Tag className="w-4 h-4 text-[#C86D51]" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (try WELCOME10)"
                    className="w-full text-xs outline-none bg-transparent text-[#2A1C16]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#2A1C16] text-white text-xs font-semibold cursor-pointer"
                >
                  {promoApplied ? 'Applied' : 'Apply'}
                </button>
              </form>
            </>
          ) : (
            /* Checkout Form Step */
            <form id="demo-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-[#2A1C16]/10 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A6659]">
                  Recipient &amp; Contact
                </div>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="WhatsApp / Mobile Number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
                />
                <textarea
                  rows={2}
                  required
                  placeholder={`Delivery Street Address in ${brand.city}`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51] resize-none"
                />
              </div>

              <div className="bg-white rounded-2xl p-4 border border-[#2A1C16]/10 space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#7A6659]">
                  Chilled Delivery Window
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="block">
                    <span className="text-[11px] text-[#7A6659] flex items-center gap-1 mb-1">
                      <Calendar className="w-3 h-3" /> Date
                    </span>
                    <input
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#2A1C16]/15 text-xs outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#7A6659] flex items-center gap-1 mb-1">
                      <Clock className="w-3 h-3" /> Window
                    </span>
                    <select
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-[#2A1C16]/15 text-xs outline-none bg-white"
                    >
                      <option>9:00 AM – 12:00 PM</option>
                      <option>12:00 PM – 3:00 PM</option>
                      <option>4:00 PM – 7:00 PM</option>
                      <option>Midnight Surprise (11 PM)</option>
                    </select>
                  </label>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && step !== 'confirmed' && (
          <div className="p-6 bg-white border-t border-[#2A1C16]/10 space-y-4">
            <div className="space-y-1.5 text-xs text-[#6B574B]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#2A1C16]">
                  {formatMoney(subtotalUSD, brand)}
                </span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#5E7452]">
                  <span>WELCOME10 (10% off)</span>
                  <span>−{formatMoney(discountUSD, brand)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Cold-Chain Delivery</span>
                <span>
                  {deliveryUSD === 0 ? 'Complimentary' : formatMoney(deliveryUSD, brand)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#2A1C16] pt-2 border-t border-[#2A1C16]/10">
                <span>Total</span>
                <span className="font-display text-2xl">{formatMoney(totalUSD, brand)}</span>
              </div>
            </div>

            {step === 'bag' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 rounded-xl text-white text-sm font-semibold shadow-md hover:opacity-95 cursor-pointer"
                style={{ backgroundColor: brand.accentHex }}
              >
                Proceed to Chilled Checkout →
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="px-4 py-3.5 rounded-xl border border-[#2A1C16]/15 text-xs font-semibold text-[#2A1C16] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="demo-checkout-form"
                  className="flex-1 py-3.5 rounded-xl text-white text-sm font-semibold shadow-md cursor-pointer"
                  style={{ backgroundColor: '#2A1C16' }}
                >
                  Place Demo Order · {formatMoney(totalUSD, brand)}
                </button>
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
