"use client";

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { translations, Language } from '../lib/translations';

interface HeaderProps {
  lang: Language;
  setLang: (l: Language) => void;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

export default function Header({ lang, setLang, onOpenComplaint, onOpenTrack }: HeaderProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/';
    return pathname.startsWith(path);
  };

  const navLinkClass = (path: string) =>
    isActive(path)
      ? 'text-gov-primary border-b-2 border-gov-accent-gold pb-1 font-bold'
      : 'hover:text-gov-primary hover:border-b-2 hover:border-gov-accent-gold pb-1 transition-all text-gov-text-secondary';

  const mobileNavLinkClass = (path: string) =>
    isActive(path)
      ? 'block py-2 px-3 bg-gov-surface-hover rounded text-gov-primary font-bold text-sm border-l-2 border-gov-accent-gold'
      : 'block py-2 px-3 hover:bg-gov-surface-hover rounded text-gov-text-primary text-sm font-medium';

  useEffect(() => {
    setIsLoggedIn(sessionStorage.getItem("ecitizen_logged_in") === "true");
    setIsAdmin(sessionStorage.getItem("ecitizen_user_role") === "admin");
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const t = translations[lang];
  const isRtl = lang === 'ar';

  const toggleLanguage = () => {
    setLang(lang === 'fr' ? 'ar' : 'fr');
  };

  return (
    <header className="w-full flex flex-col z-40 relative">
      {/* Top Contact Bar */}
      <div className="bg-gov-primary-dark text-gov-text-inverse text-xs py-2.5 px-6 border-b border-gov-accent-gold/20 select-none">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          {/* Contact Details */}
          <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-1 font-arabic" dir="ltr">
            <div className="flex items-center gap-1.5 hover:text-gov-accent-gold transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span className="font-semibold text-[11px] tracking-wide">{t.phone}</span>
            </div>
            
            <div className="flex items-center gap-1.5 hover:text-gov-accent-gold transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="text-[11px] font-medium lowercase">{t.email}</span>
            </div>
          </div>

          {/* Timing & Language Switcher */}
          <div className="flex items-center gap-4">
            <span className="opacity-75 text-[11px] hidden md:inline font-arabic">{t.officeHours}</span>
            <span className="hidden md:inline text-white/20">|</span>
            <button 
              onClick={toggleLanguage}
              className="hover:text-gov-accent-gold transition-colors font-bold tracking-wide flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded border border-white/10 text-[11px] font-arabic"
            >
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 11.37 7.363 16.5 3 18.5" />
              </svg>
              {t.langLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Main Sticky Navbar */}
      <nav 
        className={`w-full transition-all duration-300 py-3.5 px-6 border-b z-40 ${
          scrolled 
            ? 'sticky top-0 bg-white/95 backdrop-blur-md border-gov-surface-border shadow-subtle' 
            : 'relative bg-white border-gov-surface-border'
        }`}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo / Crest */}
          <a href="#" className="flex items-center gap-3 group select-none">
            <div className="relative w-11 h-11 shrink-0 flex items-center justify-center bg-gov-surface-alt border border-gov-surface-border rounded-full shadow-inner p-1">
              {/* Official Logo */}
              <div className="w-full h-full flex items-center justify-center">
                <img 
                  src="/logo.png" 
                  alt="Official Logo" 
                  className="w-8 h-8 object-contain group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
            
            <div className="flex flex-col">
              <span className="text-gov-primary font-black text-base md:text-lg tracking-wider font-arabic leading-none">{t.logoTitle}</span>
              <span className="text-[10px] text-gov-text-secondary mt-1 font-semibold font-arabic leading-none">{t.logoSubtitle}</span>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-7 text-sm font-semibold font-arabic">
            <a href="/" className={navLinkClass('/')}>{t.home}</a>
            <a href="/#services" className={isActive('/') ? 'hover:text-gov-primary hover:border-b-2 hover:border-gov-accent-gold pb-1 transition-all text-gov-text-secondary' : 'hover:text-gov-primary hover:border-b-2 hover:border-gov-accent-gold pb-1 transition-all text-gov-text-secondary'}>{t.services}</a>
            <a href="/track" className={navLinkClass('/track')}>{t.trackComplaint}</a>
            <a href="/faq" className={navLinkClass('/faq')}>{isRtl ? 'الاسئلة الشائعة' : 'FAQ'}</a>
            <a href="/guide" className={navLinkClass('/guide')}>{isRtl ? 'دليل الاستخدام' : 'Guide'}</a>
            {isAdmin && (
              <a href="/admin" className={navLinkClass('/admin') + ' text-gov-accent-gold'}>
                {isRtl ? 'لوحة التحكم' : 'Tableau de bord'}
              </a>
            )}
            <a href="#" className="hover:text-gov-primary hover:border-b-2 hover:border-gov-accent-gold pb-1 transition-all text-gov-text-secondary">{t.contact}</a>
          </div>

          {/* Action Buttons */}
          <div className="hidden lg:flex items-center gap-3">
            {isLoggedIn ? (
              <button 
                onClick={() => {
                  sessionStorage.removeItem("ecitizen_logged_in");
                  sessionStorage.removeItem("ecitizen_user_role");
                  setIsLoggedIn(false);
                  setIsAdmin(false);
                  window.location.reload();
                }}
                className="text-red-700 border border-red-200 hover:bg-red-50 hover:border-red-300 font-bold text-xs py-2.5 px-5 rounded-md transition-all duration-200 flex items-center gap-1.5 shadow-sm font-arabic"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span>{isRtl ? 'تسجيل الخروج' : 'Se déconnecter'}</span>
              </button>
            ) : (
              <a 
                href="/login"
                className="text-gov-text-secondary border border-gov-surface-border hover:bg-gov-surface-hover hover:border-gov-accent-gold/40 hover:text-gov-primary font-bold text-xs py-2.5 px-5 rounded-md transition-all duration-200 flex items-center gap-1.5 shadow-sm font-arabic"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>{t.login}</span>
              </a>
            )}
            
            <button 
              onClick={onOpenComplaint}
              className="bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse font-bold text-xs py-2.5 px-5 rounded-md transition-all duration-200 flex items-center gap-1.5 shadow-sm hover:shadow border-b-2 border-gov-primary-dark font-arabic"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>{t.ctaButton}</span>
            </button>
          </div>

          {/* Hamburger Menu Mobile Toggle */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 border border-gov-surface-border rounded-md text-gov-primary hover:bg-gov-surface-hover transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden mt-3 border-t border-gov-surface-border pt-3.5 space-y-1 animate-scale-up font-arabic">
            <a href="/" className={mobileNavLinkClass('/')}>{t.home}</a>
            <a href="/#services" onClick={() => setMobileMenuOpen(false)} className="block py-2 px-3 hover:bg-gov-surface-hover rounded text-gov-text-primary text-sm font-medium">{t.services}</a>
            <a
              href="/track"
              onClick={() => setMobileMenuOpen(false)}
              className={mobileNavLinkClass('/track')}
            >
              {t.trackComplaint}
            </a>
            <a href="/faq" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass('/faq')}>{isRtl ? 'الاسئلة الشائعة' : 'FAQ'}</a>
            <a href="/guide" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass('/guide')}>{isRtl ? 'دليل الاستخدام' : 'Guide'}</a>
            {isAdmin && (
              <a href="/admin" onClick={() => setMobileMenuOpen(false)} className={mobileNavLinkClass('/admin') + ' text-gov-accent-gold'}>
                {isRtl ? 'لوحة التحكم' : 'Tableau de bord'}
              </a>
            )}
            <a href="#" className="block py-2 px-3 hover:bg-gov-surface-hover rounded text-gov-text-primary text-sm font-medium">{t.contact}</a>
            <button 
              onClick={toggleLanguage}
              className="w-full text-right block py-2 px-3 hover:bg-gov-surface-hover rounded text-gov-primary text-sm font-bold flex items-center gap-1.5"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 11.37 7.363 16.5 3 18.5" />
              </svg>
              <span>{isRtl ? 'Français' : 'العربية'}</span>
            </button>
            
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gov-surface-border">
              {isLoggedIn ? (
                <button 
                  onClick={() => {
                    setMobileMenuOpen(false);
                    sessionStorage.removeItem("ecitizen_logged_in");
                    sessionStorage.removeItem("ecitizen_user_role");
                    setIsLoggedIn(false);
                    setIsAdmin(false);
                    window.location.reload();
                  }}
                  className="text-red-700 border border-red-200 text-center font-bold text-xs py-2.5 rounded-md flex items-center justify-center gap-1"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>{isRtl ? 'خروج' : 'Déconnexion'}</span>
                </button>
              ) : (
                <a 
                  href="/login"
                  className="text-gov-text-secondary border border-gov-surface-border text-center font-bold text-xs py-2.5 rounded-md flex items-center justify-center gap-1"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>{t.login}</span>
                </a>
              )}
              <button 
                onClick={() => { setMobileMenuOpen(false); onOpenComplaint(); }}
                className="bg-gov-primary text-gov-text-inverse text-center font-bold text-xs py-2.5 rounded-md flex items-center justify-center gap-1 shadow-sm"
              >
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>{t.ctaButton}</span>
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
