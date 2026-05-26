"use client";

import React from 'react';
import Link from 'next/link';
import { translations, Language } from '../lib/translations';

interface HeroProps {
  lang: Language;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

export default function Hero({ lang, onOpenComplaint, onOpenTrack }: HeroProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  return (
    <section 
      className="relative min-h-[580px] w-full flex items-center overflow-hidden bg-gradient-to-br from-[#FAF8F2] via-[#F6F2E7] to-[#FFFFFF] border-b border-gov-surface-border"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Decorative Zellige Pattern Overlay at super low opacity */}
      <div className="absolute inset-0 bg-zellige-pattern opacity-[0.03] bg-repeat pointer-events-none"></div>

      {/* Hero Background Image (Right side for LTR, Left side for RTL) */}
      <div 
        className={`absolute top-0 bottom-0 w-full md:w-[50%] lg:w-[55%] xl:w-[58%] h-full z-0 hidden md:block select-none ${
          isRtl ? 'left-0' : 'right-0'
        }`}
      >
        <img 
          src="/background-image.png" 
          alt="Moroccan Government Palace" 
          className="w-full h-full object-cover object-center"
        />
        
        {/* Dynamic Gradient Mask to create a seamless linear gradient transition/collision between sections */}
        <div 
          className={`absolute inset-0 z-10 pointer-events-none ${
            isRtl 
              ? 'bg-gradient-to-l from-[#FAF8F2] via-[#FAF8F2]/40 to-transparent' 
              : 'bg-gradient-to-r from-[#FAF8F2] via-[#FAF8F2]/40 to-transparent'
          }`}
        ></div>
        
        {/* Extra Bottom Overlay to blend with the border */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[#FAF8F2] to-transparent"></div>
        
        {/* Gold Border Highlight on the Edge of the Photo Section */}
        <div 
          className={`absolute top-0 bottom-0 w-1 bg-gradient-to-b from-gov-accent-gold via-gov-accent-gold/40 to-transparent z-10 ${
            isRtl ? 'right-0' : 'left-0'
          }`}
        ></div>
      </div>

      {/* Main Grid Container */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Hero Text Area (occupies 12 cols on mobile, 7 cols on larger screens) */}
          <div className="col-span-12 md:col-span-7 flex flex-col items-start text-left rtl:items-start rtl:text-right space-y-6">
            
            {/* Platform Official Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-gov-accent-goldMuted border border-gov-accent-gold/40 rounded text-gov-primary font-bold text-xs uppercase tracking-wider font-arabic">
              <span className="w-1.5 h-1.5 bg-gov-accent-gold rounded-full"></span>
              {t.heroTag}
            </div>

            {/* Main Header Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-gov-navy leading-[1.18] font-arabic max-w-xl">
              {t.heroTitle}
            </h1>

            {/* Description Text */}
            <p className="text-sm sm:text-base text-gov-text-secondary leading-relaxed max-w-lg font-medium">
              {t.heroDesc}
            </p>

            {/* Action CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2 w-full sm:w-auto">
              <button 
                onClick={onOpenComplaint}
                className="w-full sm:w-auto bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse font-bold text-sm py-3.5 px-7 rounded-md transition-all duration-200 flex items-center justify-center gap-2 shadow-md hover:shadow-lg border-b-2 border-gov-primary-dark font-arabic"
              >
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>{t.heroCtaPrimary}</span>
              </button>

              <Link 
                href="/track"
                className="w-full sm:w-auto bg-white hover:bg-gov-surface-hover text-gov-primary border border-gov-primary hover:border-gov-primary-hover font-bold text-sm py-3.5 px-7 rounded-md transition-all duration-200 flex items-center justify-center gap-2 shadow-sm font-arabic"
              >
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <span>{t.heroCtaSecondary}</span>
              </Link>
            </div>

            {/* Feature Values Indicators Row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3.5 pt-6 border-t border-gov-surface-border/60 w-full max-w-xl">
              {/* Feature 1 */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gov-primary/10 flex items-center justify-center text-gov-primary border border-gov-primary/20 shadow-inner">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-black text-gov-navy font-arabic leading-none">{t.valSecuredTitle}</span>
                  <span className="text-[10px] text-gov-text-secondary mt-1 font-medium leading-none">{t.valSecuredDesc}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="hidden sm:block h-6 w-px bg-gov-surface-border"></div>

              {/* Feature 2 */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gov-accent-goldMuted flex items-center justify-center text-gov-accent-gold border border-gov-accent-gold/20 shadow-inner">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-black text-gov-navy font-arabic leading-none">{t.valFastTitle}</span>
                  <span className="text-[10px] text-gov-text-secondary mt-1 font-medium leading-none">{t.valFastDesc}</span>
                </div>
              </div>

              {/* Divider */}
              <div className="hidden sm:block h-6 w-px bg-gov-surface-border"></div>

              {/* Feature 3 */}
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-gov-primary/10 flex items-center justify-center text-gov-primary border border-gov-primary/20 shadow-inner">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-black text-gov-navy font-arabic leading-none">{t.valTransparentTitle}</span>
                  <span className="text-[10px] text-gov-text-secondary mt-1 font-medium leading-none">{t.valTransparentDesc}</span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Area (holds visual representation on mobile, blank on desktop to let absolute BG render) */}
          <div className="col-span-12 md:col-span-5 h-[280px] w-full relative md:hidden rounded-lg overflow-hidden border border-gov-surface-border shadow">
            <img 
              src="/background-image.png" 
              alt="Moroccan Government Palace Mobile" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur px-3 py-2 rounded text-center border border-gov-accent-gold/20">
              <span className="text-xs font-bold text-gov-primary font-arabic">{t.heroTag}</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
