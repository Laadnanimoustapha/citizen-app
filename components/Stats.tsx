"use client";

import React from 'react';
import { FileCheck, Star, Clock, Users } from 'lucide-react';
import { translations, Language } from '../lib/translations';

interface StatsProps {
  lang: Language;
}

export default function Stats({ lang }: StatsProps) {
  const t = translations[lang];
  const isRtl = lang === 'ar';

  return (
    <section 
      className="py-16 bg-[#FAF8F2] border-y border-gov-surface-border relative overflow-hidden"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Background overlay details */}
      <div className="absolute inset-0 bg-zellige-pattern opacity-[0.02] bg-repeat pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Title */}
        <div className="text-center max-w-xl mx-auto mb-10">
          <h3 className="text-sm font-bold text-gov-primary tracking-widest uppercase font-arabic">
            {t.statsTitle}
          </h3>
          <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-gov-accent-gold to-transparent mx-auto mt-2"></div>
        </div>

        {/* Stats Flex Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-10 gap-x-6 items-center text-center">
          
          {/* Stat 1 */}
          <div className="space-y-2 flex flex-col items-center">
            <FileCheck className="w-12 h-12 mb-2 text-gov-primary" strokeWidth={1.5} />
            <div className="text-3xl md:text-4xl font-black text-gov-primary tracking-tight font-mono leading-none">
              {t.statsProcessedVal}
            </div>
            <div className="text-xs font-bold text-gov-text-secondary max-w-[150px] leading-tight font-arabic">
              {t.statsProcessed}
            </div>
          </div>

          {/* Stat 2 */}
          <div className="space-y-2 flex flex-col items-center">
            <Star className="w-12 h-12 mb-2 text-gov-accent-gold" strokeWidth={1.5} />
            <div className="text-3xl md:text-4xl font-black text-gov-accent-gold tracking-tight font-mono leading-none">
              {t.statsSatisfactionVal}
            </div>
            <div className="text-xs font-bold text-gov-text-secondary max-w-[150px] leading-tight font-arabic">
              {t.statsSatisfaction}
            </div>
          </div>

          {/* Stat 3 */}
          <div className="space-y-2 flex flex-col items-center">
            <Clock className="w-12 h-12 mb-2 text-gov-primary" strokeWidth={1.5} />
            <div className="text-3xl md:text-4xl font-black text-gov-primary tracking-tight font-mono leading-none">
              {t.statsTimeVal}
            </div>
            <div className="text-xs font-bold text-gov-text-secondary max-w-[150px] leading-tight font-arabic">
              {t.statsTime}
            </div>
          </div>

          {/* Stat 4 */}
          <div className="space-y-2 flex flex-col items-center">
            <Users className="w-12 h-12 mb-2 text-gov-accent-gold" strokeWidth={1.5} />
            <div className="text-3xl md:text-4xl font-black text-gov-accent-gold tracking-tight font-mono leading-none">
              {t.statsPartnersVal}
            </div>
            <div className="text-xs font-bold text-gov-text-secondary max-w-[150px] leading-tight font-arabic">
              {t.statsPartners}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
