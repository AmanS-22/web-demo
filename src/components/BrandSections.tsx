import React, { useState } from 'react';
import {
  Award,
  Camera,
  CheckCircle2,
  ChefHat,
  MapPin,
  Phone,
  Send,
  Snowflake,
  Star,
} from 'lucide-react';
import { TESTIMONIALS } from '../data/catalog';
import type { BrandConfig } from '../types/store';

interface BrandSectionsProps {
  brand: BrandConfig;
}

export const BrandSections: React.FC<BrandSectionsProps> = ({ brand }) => {
  const [inquirySent, setInquirySent] = useState(false);

  const pillars = [
    {
      icon: ChefHat,
      title: 'Small-Batch Couverture',
      text: 'Baked in micro-batches every morning using single-origin Belgian chocolate, Madagascar vanilla bean, and Cultured Normandy butter.',
    },
    {
      icon: Snowflake,
      title: 'Cold-Chain White-Glove Delivery',
      text: 'Every tiered centerpiece travels in temperature-controlled 4°C vans so buttercream edges arrive razor-sharp.',
    },
    {
      icon: Award,
      title: 'True-to-Bake 3D Preview',
      text: 'Approve proportions, fillings, drips, and chocolate plaque typography in 3D before our pastry chefs pipe a single rosette.',
    },
  ];

  return (
    <>
      {/* Craftsmanship Section */}
      <section id="craftsmanship" className="py-16 sm:py-24 bg-[#2A1C16] text-[#FAF6F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-14">
            <div className="lg:col-span-6">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E6BD63] mb-2">
                The {brand.name} Standard
              </div>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-tight">
                French patisserie craft meets effortless online ordering.
              </h2>
            </div>
            <div className="lg:col-span-6 text-sm sm:text-base text-[#D7C9BE] leading-relaxed">
              Whether it is an intimate dinner for four or a three-tier architectural wedding
              torte, our kitchen pairs zero-shortcut pastry technique with instant online
              customization—no endless phone calls required.
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl bg-white/5 border border-white/10 p-7 space-y-4 hover:bg-white/8 transition-colors"
                >
                  <div className="w-11 h-11 rounded-2xl bg-[#E6BD63]/15 text-[#E6BD63] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#CFC0B4] leading-relaxed">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C86D51] mb-2">
            Loved Across {brand.city}
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1C16]">
            Celebrations Made Memorable
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="bg-white rounded-3xl p-7 border border-[#2A1C16]/10 shadow-xs flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex gap-1">
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star
                      key={idx}
                      className="w-4 h-4 fill-[#E6BD63] text-[#E6BD63]"
                    />
                  ))}
                </div>
                <p className="text-sm text-[#4A382E] leading-relaxed italic">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="pt-4 border-t border-[#2A1C16]/8">
                <div className="text-sm font-bold text-[#2A1C16]">{t.name}</div>
                <div className="text-xs text-[#7A6659]">{t.occasion}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bespoke Events & Corporate Catering Inquiry */}
      <section id="catering" className="pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2.25rem] bg-[#F3ECE2] border border-[#2A1C16]/10 p-7 sm:p-12 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C86D51]">
              Weddings · Brand Launches · Gifting
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#2A1C16]">
              Planning an event for 50+ guests?
            </h2>
            <p className="text-sm sm:text-base text-[#5C4A3E] leading-relaxed">
              Book a private tasting box or request a custom multi-tier sketch and quote from
              our head pastry chef within 4 hours.
            </p>
            <div className="space-y-2 pt-2 text-xs text-[#5C4A3E]">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#C86D51]" />
                <span>Flagship Atelier: {brand.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#C86D51]" />
                <span>Concierge: {brand.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#C86D51]" />
                <span>{brand.instagram}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            {inquirySent ? (
              <div className="bg-white rounded-3xl p-8 border border-[#2A1C16]/10 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#5E7452] mx-auto" />
                <h3 className="font-display text-2xl font-semibold text-[#2A1C16]">
                  Tasting Request Received
                </h3>
                <p className="text-sm text-[#5C4A3E]">
                  Our pastry concierge at {brand.name} will reach out with a tailored 3D
                  moodboard and tasting menu shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setInquirySent(false)}
                  className="text-xs font-semibold text-[#C86D51] underline cursor-pointer"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setInquirySent(true);
                }}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-[#2A1C16]/10 shadow-sm space-y-3.5"
              >
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    className="px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Email or Phone"
                    className="px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select className="px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none bg-white text-[#2A1C16]">
                    <option>Wedding Centerpiece</option>
                    <option>Corporate Gifting Boxes</option>
                    <option>Milestone Birthday</option>
                    <option>Private Tasting Session</option>
                  </select>
                  <input
                    type="number"
                    min={10}
                    placeholder="Estimated Guests (e.g. 80)"
                    className="px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Share theme colors, flavor preferences, or event date..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#2A1C16]/15 text-sm outline-none focus:border-[#C86D51] resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: '#2A1C16' }}
                >
                  <Send className="w-4 h-4" />
                  Request Bespoke Proposal
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#1F1511] text-[#C8B9AE] py-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-white font-display font-bold"
              style={{ backgroundColor: brand.accentHex }}
            >
              {brand.name.charAt(0).toUpperCase()}
            </span>
            <span className="font-display text-lg text-white font-semibold">
              {brand.name}
            </span>
            <span className="text-[#8E7C70]">· {brand.city}</span>
          </div>
          <div>
            Interactive 3D E-Commerce Showcase · Built for artisanal food &amp; patisserie
            brands
          </div>
        </div>
      </footer>
    </>
  );
};
