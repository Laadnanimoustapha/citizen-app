"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Guide from '../../components/Guide';
import ComplaintModal from '../../components/ComplaintModal';
import TrackingModal from '../../components/TrackingModal';
import { Language } from '../../lib/translations';
import {
  consumeComplaintIntentFromUrl,
  getCitizenSessionEmail,
  getComplaintLoginHref,
} from '../../lib/clientAuth';

export default function GuidePage() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('fr');
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [complaintEmail, setComplaintEmail] = useState('');
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const handleOpenComplaint = () => {
    const email = getCitizenSessionEmail();

    if (!email) {
      router.push(getComplaintLoginHref());
      return;
    }

    setComplaintEmail(email);
    setIsComplaintOpen(true);
  };

  useEffect(() => {
    setMounted(true);
    const savedLang = localStorage.getItem('citizen_portal_lang') as Language;
    if (savedLang) setLang(savedLang);

    const shouldOpenComplaint = new URLSearchParams(window.location.search).get('complaint') === '1';
    if (shouldOpenComplaint) {
      const email = getCitizenSessionEmail();
      if (email) {
        consumeComplaintIntentFromUrl();
        setComplaintEmail(email);
        setIsComplaintOpen(true);
      } else {
        router.replace(getComplaintLoginHref());
      }
    }
  }, [router]);

  useEffect(() => {
    if (mounted) {
      document.documentElement.lang = lang;
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
      localStorage.setItem('citizen_portal_lang', lang);
    }
  }, [lang, mounted]);

  if (!mounted) {
    return (
      <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#FAF8F2]">
        <div className="w-12 h-12 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const isRtl = lang === 'ar';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] selection:bg-gov-accent-gold selection:text-[#083D30]">
      <Header
        lang={lang}
        setLang={setLang}
        onOpenComplaint={handleOpenComplaint}
        onOpenTrack={() => setIsTrackOpen(true)}
      />

      <main className="flex-1">
        {/* Page Banner */}
        <div
          className="bg-gov-primary border-b-2 border-gov-accent-gold py-10 px-6"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="max-w-4xl mx-auto">
            <nav className="flex items-center gap-2 text-white/60 text-xs font-medium mb-4" aria-label="Breadcrumb">
              <a href="/" className="hover:text-white transition-colors">
                {isRtl ? 'الرئيسية' : 'Accueil'}
              </a>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isRtl ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
              </svg>
              <span className="text-gov-accent-gold font-bold">
                {isRtl ? 'دليل الاستخدام' : 'Guide d\'utilisation'}
              </span>
            </nav>

            <h1 className="text-2xl sm:text-3xl font-black text-white font-arabic leading-tight">
              {isRtl ? 'دليل الاستخدام' : 'Guide d\'utilisation'}
            </h1>
            <p className="text-white/70 text-sm mt-2 font-medium font-arabic">
              {isRtl
                ? 'تعرف على كيفية تقديم شكاية وتتبع مسارها خطوة بخطوة'
                : 'Decouvrez comment deposer et suivre votre reclamation etape par etape'
              }
            </p>
          </div>
        </div>

        {/* Guide Component */}
        <Guide 
          lang={lang} 
          onOpenComplaint={handleOpenComplaint}
          onOpenTrack={() => setIsTrackOpen(true)}
        />
      </main>

      <Footer
        lang={lang}
        onOpenComplaint={handleOpenComplaint}
        onOpenTrack={() => setIsTrackOpen(true)}
      />

      <ComplaintModal
        isOpen={isComplaintOpen}
        onClose={() => setIsComplaintOpen(false)}
        lang={lang}
        userEmail={complaintEmail}
      />

      <TrackingModal
        isOpen={isTrackOpen}
        onClose={() => setIsTrackOpen(false)}
        lang={lang}
      />
    </div>
  );
}
