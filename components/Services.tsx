"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, MessageCircle, PenLine, Search } from 'lucide-react';
import { translations, Language } from '../lib/translations';

interface ServicesProps {
  lang: Language;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

export default function Services({ lang, onOpenComplaint }: ServicesProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  return (
    <section
      id="services"
      className="relative overflow-hidden border-y border-gov-surface-border bg-[#FAF8F2] px-6 py-14 md:py-20"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="absolute inset-0 bg-zellige-pattern bg-repeat opacity-[0.025] pointer-events-none"></div>
      <svg
        aria-hidden="true"
        viewBox="0 0 160 620"
        preserveAspectRatio="none"
        className={`pointer-events-none absolute -top-1 z-0 hidden h-[calc(100%+0.5rem)] w-40 md:block ${
          isRtl
            ? 'right-[calc(50%-2rem)] -scale-x-100 lg:right-[calc(45%-2rem)] xl:right-[calc(42%-2rem)]'
            : 'left-[calc(50%-2rem)] lg:left-[calc(45%-2rem)] xl:left-[calc(42%-2rem)]'
        }`}
      >
        <path
          d="M80 0 C78 42 70 66 62 92 C51 130 78 158 106 187 C124 206 142 224 136 246 C130 269 118 270 115 306 C110 365 111 455 102 517 C98 554 88 585 72 620"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative z-10 max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded border border-gov-accent-gold/40 bg-gov-accent-goldMuted px-3 py-1 text-[11px] font-black uppercase tracking-wider text-gov-primary font-arabic">
              <span className="h-1.5 w-1.5 rounded-full bg-gov-accent-gold"></span>
              {t.services}
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black leading-tight text-gov-primary font-arabic">
              {t.servicesTitle}
            </h2>
            <p className="text-sm sm:text-base font-medium leading-relaxed text-gov-text-secondary font-arabic">
              {t.servicesSubtitle}
            </p>
          </div>

          <div className="hidden md:flex items-center gap-3 border-b-2 border-gov-accent-gold pb-2 text-xs font-bold text-gov-primary font-arabic">
            <span>{t.valSecuredTitle}</span>
            <span className="h-1 w-1 rounded-full bg-gov-accent-gold"></span>
            <span>{t.valFastTitle}</span>
            <span className="h-1 w-1 rounded-full bg-gov-accent-gold"></span>
            <span>{t.valTransparentTitle}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <article className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-lg border border-gov-primary-dark bg-gov-primary p-6 text-gov-text-inverse shadow-panel transition-all duration-300 hover:-translate-y-1">
            <div className="absolute left-0 right-0 top-0 h-1 bg-gov-accent-gold"></div>
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-white">
                  <PenLine className="h-6 w-6" strokeWidth={2} />
                </div>
                <span className="text-xs font-black text-gov-accent-gold">01</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-xl font-black leading-snug font-arabic">{t.srvFileTitle}</h3>
                <p className="text-sm font-medium leading-relaxed text-white/80">
                  {t.srvFileDesc}
                </p>
              </div>
            </div>

            <button
              onClick={onOpenComplaint}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-black text-gov-primary shadow-sm transition-all duration-200 hover:bg-[#F5F0E6] font-arabic"
            >
              <span>{t.srvFileBtn}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" strokeWidth={2.4} />
            </button>
          </article>

          <article className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-lg border border-gov-primary-dark bg-gov-primary p-6 text-gov-text-inverse shadow-panel transition-all duration-300 hover:-translate-y-1">
            <div className="absolute left-0 right-0 top-0 h-1 bg-gov-accent-gold"></div>
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-white">
                  <Search className="h-6 w-6" strokeWidth={2} />
                </div>
                <span className="text-xs font-black text-gov-accent-gold">02</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-black leading-snug font-arabic">{t.srvTrackTitle}</h3>
                <p className="text-sm font-medium leading-relaxed text-white/80">
                  {t.srvTrackDesc}
                </p>
              </div>
            </div>

            <Link
              href="/track"
              className="mt-8 inline-flex items-center justify-between gap-3 rounded-md bg-white px-4 py-3 text-sm font-black text-gov-primary shadow-sm transition-all duration-200 hover:bg-[#F5F0E6] font-arabic"
            >
              <span>{t.srvTrackBtn}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" strokeWidth={2.4} />
            </Link>
          </article>

          <article className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-lg border border-gov-primary-dark bg-gov-primary p-6 text-gov-text-inverse shadow-panel transition-all duration-300 hover:-translate-y-1">
            <div className="absolute left-0 right-0 top-0 h-1 bg-gov-accent-gold"></div>
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-white">
                  <MessageCircle className="h-6 w-6" strokeWidth={2} />
                </div>
                <span className="text-xs font-black text-gov-accent-gold">03</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-black leading-snug font-arabic">{t.srvRespTitle}</h3>
                <p className="text-sm font-medium leading-relaxed text-white/80">
                  {t.srvRespDesc}
                </p>
              </div>
            </div>

            <a
              href="/faq"
              className="mt-8 inline-flex items-center justify-between gap-3 rounded-md bg-white px-4 py-3 text-sm font-black text-gov-primary shadow-sm transition-all duration-200 hover:bg-[#F5F0E6] font-arabic"
            >
              <span>{t.srvRespBtn}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" strokeWidth={2.4} />
            </a>
          </article>

          <article className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-lg border border-gov-primary-dark bg-gov-primary p-6 text-gov-text-inverse shadow-panel transition-all duration-300 hover:-translate-y-1">
            <div className="absolute left-0 right-0 top-0 h-1 bg-gov-accent-gold"></div>
            <div className="space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center text-white">
                  <Building2 className="h-6 w-6" strokeWidth={2} />
                </div>
                <span className="text-xs font-black text-gov-accent-gold">04</span>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-black leading-snug font-arabic">{t.srvPubTitle}</h3>
                <p className="text-sm font-medium leading-relaxed text-white/80">
                  {t.srvPubDesc}
                </p>
              </div>
            </div>

            <a
              href="https://www.service-public.ma"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-between gap-3 rounded-md bg-white px-4 py-3 text-sm font-black text-gov-primary shadow-sm transition-all duration-200 hover:bg-[#F5F0E6] font-arabic"
            >
              <span>{t.srvPubBtn}</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" strokeWidth={2.4} />
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
