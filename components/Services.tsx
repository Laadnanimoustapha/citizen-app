"use client";

import React from 'react';
import { translations, Language } from '../lib/translations';

interface ServicesProps {
  lang: Language;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

export default function Services({ lang, onOpenComplaint, onOpenTrack }: ServicesProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  return (
    <section 
      id="services" 
      className="py-16 md:py-24 px-6 bg-white"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-gov-primary font-arabic relative inline-block pb-3">
            {t.servicesTitle}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gov-accent-gold rounded"></span>
          </h2>
          <p className="text-xs sm:text-sm text-gov-text-secondary font-medium font-arabic">
            {t.servicesSubtitle}
          </p>
        </div>

        {/* Services Grid (4 Cards) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6.5 pt-4">
          
          {/* Card 1: Déposer une réclamation */}
          <div className="bg-[#FAF8F2] hover:bg-[#FAF8F2]/60 border border-gov-surface-border rounded-lg p-6 flex flex-col justify-between min-h-[280px] shadow-subtle hover:shadow-panel hover:-translate-y-1.5 hover:border-gov-accent-gold/30 transition-all duration-300 relative group overflow-hidden">
            {/* Top Accent line scale on hover */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gov-primary to-gov-accent-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            
            <div className="space-y-4">
              {/* Icon Wrapping */}
              <div className="w-12 h-12 rounded-lg bg-gov-primary flex items-center justify-center text-gov-text-inverse shadow-md shadow-gov-primary/10 group-hover:scale-105 transition-transform duration-200">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-base font-bold text-gov-primary font-arabic">{t.srvFileTitle}</h3>
                <p className="text-xs text-gov-text-secondary leading-relaxed font-medium">
                  {t.srvFileDesc}
                </p>
              </div>
            </div>

            <button 
              onClick={onOpenComplaint}
              className="mt-6 text-xs font-bold text-gov-primary group-hover:text-gov-primary-hover flex items-center gap-1.5 transition-colors font-arabic"
            >
              <span>{t.srvFileBtn}</span>
              <svg className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          {/* Card 2: Suivre ma réclamation */}
          <div className="bg-[#FAF8F2] hover:bg-[#FAF8F2]/60 border border-gov-surface-border rounded-lg p-6 flex flex-col justify-between min-h-[280px] shadow-subtle hover:shadow-panel hover:-translate-y-1.5 hover:border-gov-accent-gold/30 transition-all duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gov-primary to-gov-accent-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gov-accent-gold flex items-center justify-center text-gov-text-inverse shadow-md shadow-gov-accent-gold/10 group-hover:scale-105 transition-transform duration-200">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-base font-bold text-gov-primary font-arabic">{t.srvTrackTitle}</h3>
                <p className="text-xs text-gov-text-secondary leading-relaxed font-medium">
                  {t.srvTrackDesc}
                </p>
              </div>
            </div>

            <button 
              onClick={onOpenTrack}
              className="mt-6 text-xs font-bold text-gov-primary group-hover:text-gov-primary-hover flex items-center gap-1.5 transition-colors font-arabic"
            >
              <span>{t.srvTrackBtn}</span>
              <svg className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          {/* Card 3: Réponses officielles */}
          <div className="bg-[#FAF8F2] hover:bg-[#FAF8F2]/60 border border-gov-surface-border rounded-lg p-6 flex flex-col justify-between min-h-[280px] shadow-subtle hover:shadow-panel hover:-translate-y-1.5 hover:border-gov-accent-gold/30 transition-all duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gov-primary to-gov-accent-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gov-navy flex items-center justify-center text-gov-text-inverse shadow-md shadow-gov-navy/10 group-hover:scale-105 transition-transform duration-200">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-base font-bold text-gov-primary font-arabic">{t.srvRespTitle}</h3>
                <p className="text-xs text-gov-text-secondary leading-relaxed font-medium">
                  {t.srvRespDesc}
                </p>
              </div>
            </div>

            <button 
              onClick={onOpenTrack} // Redirect to track for sample resolutions
              className="mt-6 text-xs font-bold text-gov-primary group-hover:text-gov-primary-hover flex items-center gap-1.5 transition-colors font-arabic"
            >
              <span>{t.srvRespBtn}</span>
              <svg className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          {/* Card 4: Services publics */}
          <div className="bg-[#FAF8F2] hover:bg-[#FAF8F2]/60 border border-gov-surface-border rounded-lg p-6 flex flex-col justify-between min-h-[280px] shadow-subtle hover:shadow-panel hover:-translate-y-1.5 hover:border-gov-accent-gold/30 transition-all duration-300 relative group overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gov-primary to-gov-accent-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
            
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-lg bg-gov-primary-dark flex items-center justify-center text-gov-text-inverse shadow-md shadow-gov-primary-dark/10 group-hover:scale-105 transition-transform duration-200">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-base font-bold text-gov-primary font-arabic">{t.srvPubTitle}</h3>
                <p className="text-xs text-gov-text-secondary leading-relaxed font-medium">
                  {t.srvPubDesc}
                </p>
              </div>
            </div>

            <a 
              href="https://www.service-public.ma"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 text-xs font-bold text-gov-primary group-hover:text-gov-primary-hover flex items-center gap-1.5 transition-colors font-arabic"
            >
              <span>{t.srvPubBtn}</span>
              <svg className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 rtl:group-hover:-translate-x-1`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}
