"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Building2, CheckCircle2, MessageCircle, PenLine, Search } from 'lucide-react';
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
      className="relative overflow-hidden border-y border-gov-surface-border bg-white px-6 py-14 md:py-20"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="absolute inset-x-0 top-0 h-24 bg-[#FAF8F2] pointer-events-none"></div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded border border-gov-accent-gold/40 bg-gov-accent-goldMuted px-3 py-1 text-[11px] font-black uppercase tracking-wider text-gov-primary font-arabic">
              <span className="h-1.5 w-1.5 rounded-full bg-gov-accent-gold"></span>
              {t.services}
            </div>

            <div className="space-y-3">
              <h2 className="max-w-xl text-2xl sm:text-3xl lg:text-4xl font-black leading-tight text-gov-primary font-arabic">
                {t.servicesTitle}
              </h2>
              <p className="max-w-lg text-sm sm:text-base font-medium leading-relaxed text-gov-text-secondary font-arabic">
                {t.servicesSubtitle}
              </p>
            </div>

            <div className="grid max-w-xl grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="flex items-center gap-2 border-t-2 border-gov-accent-gold pt-3 text-sm font-black text-gov-primary font-arabic">
                <CheckCircle2 className="h-4 w-4 text-gov-accent-gold" strokeWidth={2.4} />
                <span>{t.valSecuredTitle}</span>
              </div>
              <div className="flex items-center gap-2 border-t-2 border-gov-accent-gold/60 pt-3 text-sm font-black text-gov-primary font-arabic">
                <CheckCircle2 className="h-4 w-4 text-gov-accent-gold" strokeWidth={2.4} />
                <span>{t.valFastTitle}</span>
              </div>
              <div className="flex items-center gap-2 border-t-2 border-gov-accent-gold/35 pt-3 text-sm font-black text-gov-primary font-arabic">
                <CheckCircle2 className="h-4 w-4 text-gov-accent-gold" strokeWidth={2.4} />
                <span>{t.valTransparentTitle}</span>
              </div>
            </div>
          </div>

          <div className="overflow-hidden border-y border-gov-surface-border bg-[#FAF8F2]">
            <div className="grid grid-cols-[4px_1fr] border-b border-gov-surface-border bg-white">
              <div className="bg-gov-accent-gold"></div>
              <button
                onClick={onOpenComplaint}
                className="group flex w-full items-center gap-4 px-5 py-5 text-left transition-colors hover:bg-[#FAF8F2] rtl:text-right"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-gov-primary text-white shadow-sm">
                  <PenLine className="h-5 w-5" strokeWidth={2.2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-black leading-snug text-gov-primary font-arabic">
                    {t.srvFileTitle}
                  </span>
                  <span className="mt-1 block text-sm font-medium leading-relaxed text-gov-text-secondary">
                    {t.srvFileDesc}
                  </span>
                </span>
                <span className="hidden shrink-0 items-center gap-2 text-sm font-black text-gov-primary font-arabic sm:inline-flex">
                  {t.srvFileBtn}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" strokeWidth={2.4} />
                </span>
              </button>
            </div>

            <ServiceLink
              href="/track"
              icon={<Search className="h-5 w-5" strokeWidth={2.2} />}
              title={t.srvTrackTitle}
              description={t.srvTrackDesc}
              action={t.srvTrackBtn}
              accent="gold"
            />

            <ServiceLink
              href="/faq"
              icon={<MessageCircle className="h-5 w-5" strokeWidth={2.2} />}
              title={t.srvRespTitle}
              description={t.srvRespDesc}
              action={t.srvRespBtn}
              accent="navy"
            />

            <ServiceLink
              href="https://www.service-public.ma"
              icon={<Building2 className="h-5 w-5" strokeWidth={2.2} />}
              title={t.srvPubTitle}
              description={t.srvPubDesc}
              action={t.srvPubBtn}
              accent="green"
              external
            />
          </div>
        </div>
      </div>
    </section>
  );
}

interface ServiceLinkProps {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  action: string;
  accent: 'gold' | 'navy' | 'green';
  external?: boolean;
}

function ServiceLink({ href, icon, title, description, action, accent, external }: ServiceLinkProps) {
  const accentClass = {
    gold: 'bg-gov-accent-gold',
    navy: 'bg-gov-navy',
    green: 'bg-gov-primary',
  }[accent];

  const iconClass = {
    gold: 'bg-gov-accent-goldMuted text-gov-primary',
    navy: 'bg-gov-navy text-white',
    green: 'bg-gov-primary text-white',
  }[accent];

  return (
    <div className="grid grid-cols-[4px_1fr] border-b border-gov-surface-border last:border-b-0">
      <div className={accentClass}></div>
      <Link
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        className="group flex items-center gap-4 px-5 py-5 transition-colors hover:bg-white"
      >
        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md shadow-sm ${iconClass}`}>
          {icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-base font-black leading-snug text-gov-primary font-arabic">
            {title}
          </span>
          <span className="mt-1 block text-sm font-medium leading-relaxed text-gov-text-secondary">
            {description}
          </span>
        </span>
        <span className="hidden shrink-0 items-center gap-2 text-sm font-black text-gov-primary font-arabic sm:inline-flex">
          {action}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" strokeWidth={2.4} />
        </span>
      </Link>
    </div>
  );
}
