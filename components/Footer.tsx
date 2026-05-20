"use client";

import React, { useState } from 'react';
import { translations, Language } from '../lib/translations';

interface FooterProps {
  lang: Language;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

export default function Footer({ lang, onOpenComplaint, onOpenTrack }: FooterProps) {
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const t = translations[lang];
  const isRtl = lang === 'ar';

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer 
      className="bg-[#083D30] text-gov-text-inverse pt-16 pb-8 border-t-4 border-gov-accent-gold relative overflow-hidden select-none"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Subtle Moroccan Zellige Background Pattern Overlay */}
      <div className="absolute inset-0 bg-zellige-pattern opacity-[0.03] bg-repeat pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Top 5-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-12 border-b border-white/10">
          
          {/* Column 1: Logo & General Description (Span 4) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 shrink-0 flex items-center justify-center bg-white/5 border border-white/10 rounded-full shadow-inner p-1">
                <svg className="w-8 h-8 text-gov-accent-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M12 2l2.5 5.5L20 8.5l-4.5 4 1.5 6-5-3.5-5 3.5 1.5-6L3 8.5l5.5-1L12 2z" fill="#D4AF37" stroke="#FAF8F2" strokeWidth="1"/>
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-black text-base md:text-lg tracking-wider font-arabic leading-none">{t.logoTitle}</span>
                <span className="text-[10px] text-gov-accent-gold mt-1 font-semibold leading-none">{t.logoSubtitle}</span>
              </div>
            </div>

            <p className="text-xs text-white/70 leading-relaxed font-medium font-arabic max-w-sm">
              {t.footerDesc}
            </p>

            {/* Direct Contact Info */}
            <div className="space-y-2.5 pt-2 text-xs text-white/80 font-arabic">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gov-accent-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span className="font-semibold tracking-wide" dir="ltr">{t.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gov-accent-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span className="font-medium tracking-wide lowercase">{t.email}</span>
              </div>
              <div className="flex items-start gap-2">
                <svg className="w-4 h-4 text-gov-accent-gold shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="leading-relaxed text-[11px] font-medium">{t.footerAddrVal}</span>
              </div>
            </div>

            {/* Social Icons Group */}
            <div className="flex items-center gap-2.5 pt-3">
              {['facebook', 'twitter', 'youtube', 'linkedin'].map((social) => (
                <a 
                  key={social} 
                  href="#" 
                  aria-label={`Visitez notre page ${social}`}
                  className="w-8 h-8 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white/80 hover:text-gov-accent-gold hover:border-gov-accent-gold/40 hover:bg-white/10 transition-all duration-200"
                >
                  {social === 'facebook' && (
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                    </svg>
                  )}
                  {social === 'twitter' && (
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  )}
                  {social === 'youtube' && (
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M19.812 5.418c.861.23 1.538.907 1.768 1.768C21.998 8.746 22 12 22 12s0 3.255-.42 4.814a2.504 2.504 0 0 1-1.768 1.768c-1.558.42-7.812.42-7.812.42s-6.254 0-7.812-.42a2.504 2.504 0 0 1-1.768-1.768C2 15.255 2 12 2 12s0-3.255.42-4.814a2.504 2.504 0 0 1 1.768-1.768c1.558-.42 7.812-.42 7.812-.42s6.254 0 7.812.42zm-11.109 9.87L14.7 12l-5.997-3.287v6.575z" clipRule="evenodd" />
                    </svg>
                  )}
                  {social === 'linkedin' && (
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                    </svg>
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Column 2: Plateforme (Span 2) */}
          <div className="lg:col-span-2 space-y-4 font-arabic">
            <h4 className="text-xs font-black uppercase text-gov-accent-gold tracking-widest border-b border-white/5 pb-2.5">{t.colPlatform}</h4>
            <ul className="space-y-2.5 text-xs text-white/70 font-medium">
              <li>
                <button onClick={onOpenComplaint} className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {t.srvFileTitle}
                </button>
              </li>
              <li>
                <button onClick={onOpenTrack} className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {t.srvTrackTitle}
                </button>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'دليل الاستخدام' : 'Guide d\'utilisation'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Services (Span 2) */}
          <div className="lg:col-span-2 space-y-4 font-arabic">
            <h4 className="text-xs font-black uppercase text-gov-accent-gold tracking-widest border-b border-white/5 pb-2.5">{t.colServices}</h4>
            <ul className="space-y-2.5 text-xs text-white/70 font-medium">
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'الخدمات العمومية' : 'Services publics'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'الإدارات الشريكة' : 'Administrations'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'الإجراءات عبر الإنترنت' : 'Démarches en ligne'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'الشكايات حسب الموضوع' : 'Réclamations par thème'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Informations (Span 2) */}
          <div className="lg:col-span-2 space-y-4 font-arabic">
            <h4 className="text-xs font-black uppercase text-gov-accent-gold tracking-widest border-b border-white/5 pb-2.5">{t.colInfo}</h4>
            <ul className="space-y-2.5 text-xs text-white/70 font-medium">
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {t.news}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {t.about}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'نصوص قانونية' : 'Mentions légales'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'سياسة الخصوصية' : 'Politique de confidentialité'}
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5 group">
                  <span className="text-[10px] text-gov-accent-gold opacity-60 group-hover:translate-x-0.5 transition-transform">❯</span>
                  {isRtl ? 'شروط الاستخدام' : 'Conditions d\'utilisation'}
                </a>
              </li>
            </ul>
          </div>

          {/* Column 5: Newsletter form (Span 2) */}
          <div className="lg:col-span-2 space-y-4 font-arabic">
            <h4 className="text-xs font-black uppercase text-gov-accent-gold tracking-widest border-b border-white/5 pb-2.5">{t.newsletterTitle}</h4>
            <p className="text-[11px] text-white/60 leading-relaxed font-medium">
              {t.newsletterDesc}
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input 
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t.newsletterPlaceholder}
                  className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-xs focus:outline-none focus:border-gov-accent-gold text-white pl-8 pr-3 font-semibold placeholder-white/35"
                />
                <svg className="w-3.5 h-3.5 text-white/40 absolute left-2.5 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <button 
                type="submit"
                disabled={subscribed}
                className="w-full bg-gov-accent-gold hover:bg-gov-accent-gold/90 disabled:bg-gov-accent-gold/40 text-[#083D30] font-black text-xs py-2.5 rounded transition-all duration-200 flex items-center justify-center gap-1.5 shadow"
              >
                <span>{subscribed ? (isRtl ? 'تم الاشتراك' : 'Inscrit') : t.newsletterBtn}</span>
                <svg className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </form>
          </div>

        </div>

        {/* Separator Divider with Moroccan Star Emblem in Center */}
        <div className="relative py-8 flex items-center justify-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
          <div className="relative bg-[#083D30] px-4 text-gov-accent-gold z-10 select-none">
            {/* star shape svg */}
            <svg className="w-6 h-6 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M12 2l2.5 5.5L20 8.5l-4.5 4 1.5 6-5-3.5-5 3.5 1.5-6L3 8.5l5.5-1L12 2z" fill="#D4AF37" stroke="#083D30" strokeWidth="1"/>
            </svg>
          </div>
        </div>

        {/* Middle Section: Administrative Commitments & Value Statements */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-center lg:text-left rtl:lg:text-right pb-10 border-b border-white/10 font-arabic">
          
          {/* Commitment 1: Sécurisé */}
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 p-4 rounded bg-white/5 border border-white/5 shadow-inner">
            <div className="w-10 h-10 shrink-0 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-gov-accent-gold">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <div className="space-y-1 text-center lg:text-left rtl:lg:text-right">
              <h5 className="text-xs font-bold tracking-wider text-gov-accent-gold">{t.valSecuredTitle}</h5>
              <p className="text-[10px] text-white/60 leading-normal">{t.valSecuredDesc}</p>
            </div>
          </div>

          {/* Commitment 2: Rapide */}
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 p-4 rounded bg-white/5 border border-white/5 shadow-inner">
            <div className="w-10 h-10 shrink-0 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-gov-accent-gold">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="space-y-1 text-center lg:text-left rtl:lg:text-right">
              <h5 className="text-xs font-bold tracking-wider text-gov-accent-gold">{t.valFastTitle}</h5>
              <p className="text-[10px] text-white/60 leading-normal">{t.valFastDesc}</p>
            </div>
          </div>

          {/* Commitment 3: Transparent */}
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 p-4 rounded bg-white/5 border border-white/5 shadow-inner">
            <div className="w-10 h-10 shrink-0 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-gov-accent-gold">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </div>
            <div className="space-y-1 text-center lg:text-left rtl:lg:text-right">
              <h5 className="text-xs font-bold tracking-wider text-gov-accent-gold">{t.valTransparentTitle}</h5>
              <p className="text-[10px] text-white/60 leading-normal">{t.valTransparentDesc}</p>
            </div>
          </div>

          {/* Commitment 4: Support */}
          <div className="flex flex-col lg:flex-row items-center lg:items-start gap-4 p-4 rounded bg-white/5 border border-white/5 shadow-inner">
            <div className="w-10 h-10 shrink-0 bg-white/5 rounded-full border border-white/10 flex items-center justify-center text-gov-accent-gold">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <div className="space-y-1 text-center lg:text-left rtl:lg:text-right">
              <h5 className="text-xs font-bold tracking-wider text-gov-accent-gold">{t.valListeningTitle}</h5>
              <p className="text-[10px] text-white/60 leading-normal">{t.valListeningDesc}</p>
            </div>
          </div>

        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-semibold text-white/55 font-arabic select-none">
          <div className="text-center md:text-left rtl:md:text-right">
            {t.copyright}
          </div>

          {/* Morocco Kingdom Branding & Accessibility Links */}
          <div className="flex items-center gap-4.5 font-arabic">
            {/* Government Emblem */}
            <div className="flex items-center gap-2 border-r border-white/10 pr-4.5 rtl:border-r-0 rtl:border-l rtl:pr-0 rtl:pl-4.5">
              {/* official national logo.png asset used if exists, or vector */}
              <img 
                src="/logo.png" 
                alt="Moroccan Royal Crest" 
                className="h-8.5 w-auto object-contain brightness-0 invert" 
              />
              <span className="text-[11px] font-bold text-white/70 tracking-wide">{t.moroccoGov}</span>
            </div>

            {/* Accessibility Shortcut */}
            <a href="#" className="hover:text-gov-accent-gold transition-colors flex items-center gap-1.5">
              <svg className="w-4.5 h-4.5 text-white/65" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2c5.52 0 10 4.48 10 10s-4.48 10-10 10S2 17.52 2 12 6.48 2 12 2m0 2c-4.42 0-8 3.58-8 8s3.58 8 8 8 8-3.58 8-8-3.58-8-8-8m0 2c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2m4 5h-3v5h-2v-5H9v-2h8v2z" />
              </svg>
              <span>{t.accessibility}</span>
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}
