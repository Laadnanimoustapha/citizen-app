"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../components/Header';
import Hero from '../components/Hero';
import Services from '../components/Services';
import Stats from '../components/Stats';
import Footer from '../components/Footer';
import ComplaintModal from '../components/ComplaintModal';
import { Language } from '../lib/translations';
import {
  consumeComplaintIntentFromUrl,
  getCitizenSessionEmail,
  getComplaintLoginHref,
} from '../lib/clientAuth';

export default function Home() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('fr');
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [complaintEmail, setComplaintEmail] = useState('');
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

  // Sync document language and direction with state
  useEffect(() => {
    setMounted(true);
    
    // Admin access restriction
    const userRole = sessionStorage.getItem('ecitizen_user_role');
    if (userRole === 'admin') {
      router.push('/admin');
      return;
    }
    
    // Check if the user has a saved preference, otherwise default to French matching mockup
    const savedLang = localStorage.getItem('citizen_portal_lang') as Language;
    if (savedLang) {
      setLang(savedLang);
    }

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

  const toggleLanguage = (newLang: Language) => {
    setLang(newLang);
  };

  // Prevent flash during mount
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
      {/* Sticky Header */}
      <Header 
        lang={lang} 
        setLang={toggleLanguage} 
        onOpenComplaint={handleOpenComplaint} 
        onOpenTrack={() => {}} 
      />

      {/* Main Body content */}
      <main className="flex-1">
        {/* Institutional Hero Banner */}
        <Hero 
          lang={lang} 
          onOpenComplaint={handleOpenComplaint} 
          onOpenTrack={() => {}} 
        />

        {/* Public online services grid cards */}
        <Services 
          lang={lang} 
          onOpenComplaint={handleOpenComplaint} 
          onOpenTrack={() => {}} 
        />

        {/* Dynamic platform operational numbers */}
        <Stats lang={lang} />
      </main>

      {/* Royal Moroccan governmental footer layout */}
      <Footer 
        lang={lang} 
        onOpenComplaint={handleOpenComplaint} 
        onOpenTrack={() => {}} 
      />

      {/* Complaint filing wizard Modal */}
      <ComplaintModal 
        isOpen={isComplaintOpen} 
        onClose={() => setIsComplaintOpen(false)} 
        lang={lang}
        userEmail={complaintEmail}
      />
    </div>
  );
}
