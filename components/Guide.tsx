"use client";

import React from 'react';
import { Language } from '../lib/translations';

interface GuideProps {
  lang: Language;
  onOpenComplaint: () => void;
  onOpenTrack: () => void;
}

interface GuideStep {
  numberFr: string;
  numberAr: string;
  titleFr: string;
  titleAr: string;
  descFr: string;
  descAr: string;
  icon: React.ReactNode;
  accentColor: string;
}

const guideSteps: Omit<GuideStep, 'icon' | 'accentColor'>[] = [
  {
    numberFr: "01",
    numberAr: "01",
    titleFr: "Acceder a la plateforme",
    titleAr: "الدخول الى البوابة",
    descFr: "Rendez-vous sur la page d'accueil de la plateforme E-CITIZEN. Vous pouvez y acceder depuis n'importe quel navigateur web sur ordinateur, tablette ou telephone portable. Aucune inscription prealable n'est necessaire pour deposer une reclamation.",
    descAr: "توجه الى الصفحة الرئيسية لبوابة المواطن الالكتروني. يمكنك الوصول اليها من اي متصفح ويب على الحاسوب او اللوح الالكتروني او الهاتف المحمول. لا يلزم اي تسجيل مسبق لتقديم شكاية."
  },
  {
    numberFr: "02",
    numberAr: "02",
    titleFr: "Cliquer sur Deposer une reclamation",
    titleAr: "النقر على تقديم شكاية",
    descFr: "Depuis la barre de navigation ou la section des services, cliquez sur le bouton \"Deposer une reclamation\". Un formulaire interactif en trois etapes s'ouvrira pour vous guider dans le processus de soumission.",
    descAr: "من شريط التنقل او قسم الخدمات، انقر على زر \"تقديم شكاية\". سيفتح نموذج تفاعلي من ثلاث خطوات لارشادك خلال عملية الارسال."
  },
  {
    numberFr: "03",
    numberAr: "03",
    titleFr: "Remplir les informations personnelles",
    titleAr: "ملء المعلومات الشخصية",
    descFr: "Dans la premiere etape, saisissez vos informations personnelles : nom complet, numero de CIN (Carte d'Identite Nationale), numero de telephone et adresse e-mail. Ces informations sont necessaires pour le traitement de votre dossier et restent strictement confidentielles.",
    descAr: "في الخطوة الاولى، ادخل معلوماتك الشخصية: الاسم الكامل، رقم بطاقة التعريف الوطنية، رقم الهاتف والبريد الالكتروني. هذه المعلومات ضرورية لمعالجة ملفك وتبقى سرية تماماً."
  },
  {
    numberFr: "04",
    numberAr: "04",
    titleFr: "Decrire la reclamation",
    titleAr: "وصف الشكاية",
    descFr: "Dans la deuxieme etape, selectionnez le type de reclamation et l'administration concernee. Redigez ensuite une description detaillee de votre situation en precisant les faits, les dates et tout element pertinent pour faciliter le traitement.",
    descAr: "في الخطوة الثانية، اختر نوع الشكاية والادارة المعنية. ثم اكتب وصفاً مفصلاً لوضعيتك مع تحديد الوقائع والتواريخ وكل عنصر مفيد لتسهيل المعالجة."
  },
  {
    numberFr: "05",
    numberAr: "05",
    titleFr: "Joindre les pieces justificatives",
    titleAr: "ارفاق الوثائق الداعمة",
    descFr: "Dans la troisieme etape, vous pouvez joindre des documents justificatifs (PDF, PNG, JPG - max 5 Mo par fichier). Cochez ensuite la case d'engagement certifiant l'exactitude de vos informations, puis cliquez sur \"Soumettre\".",
    descAr: "في الخطوة الثالثة، يمكنك ارفاق وثائق داعمة (PDF، PNG، JPG - بحد اقصى 5 ميغابايت لكل ملف). ثم ضع علامة على خانة الاقرار بصحة المعلومات وانقر على \"ارسال\"."
  },
  {
    numberFr: "06",
    numberAr: "06",
    titleFr: "Obtenir le numero de reference",
    titleAr: "الحصول على رقم المرجع",
    descFr: "Apres la soumission reussie, vous recevrez un numero de reference unique (format : CIT-2026-XXXX). Conservez precieusement ce numero. Vous pouvez egalement telecharger un recu PDF officiel contenant tous les details de votre reclamation.",
    descAr: "بعد الارسال الناجح، ستحصل على رقم مرجع فريد (الصيغة: CIT-2026-XXXX). احتفظ بهذا الرقم جيداً. يمكنك ايضاً تحميل ايصال رسمي بصيغة PDF يحتوي على جميع تفاصيل شكايتك."
  },
  {
    numberFr: "07",
    numberAr: "07",
    titleFr: "Suivre l'etat de votre reclamation",
    titleAr: "تتبع حالة شكايتك",
    descFr: "A tout moment, cliquez sur \"Suivre ma reclamation\" et saisissez votre numero de reference. Le systeme affichera l'etat actuel de votre dossier : Soumise, En cours d'examen, ou Resolue. Vous pourrez ainsi suivre chaque etape du traitement en temps reel.",
    descAr: "في اي وقت، انقر على \"تتبع شكايتي\" وادخل رقم المرجع الخاص بك. سيعرض النظام الحالة الحالية لملفك: مرسلة، قيد الدراسة، او معالجة. ستتمكن من متابعة كل مرحلة من مراحل المعالجة في الوقت الفعلي."
  }
];

const stepIcons = [
  // 01 - Globe/Access
  <svg key="01" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>,
  // 02 - Click/Cursor
  <svg key="02" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
  </svg>,
  // 03 - User info
  <svg key="03" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>,
  // 04 - Document/Description
  <svg key="04" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>,
  // 05 - Attach/Upload
  <svg key="05" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>,
  // 06 - Checkmark/Reference
  <svg key="06" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>,
  // 07 - Search/Track
  <svg key="07" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
];

const accentColors = [
  "bg-gov-primary",
  "bg-gov-accent-gold",
  "bg-gov-primary",
  "bg-gov-accent-gold",
  "bg-gov-primary",
  "bg-gov-accent-gold",
  "bg-gov-primary"
];

export default function Guide({ lang, onOpenComplaint, onOpenTrack }: GuideProps) {
  const isRtl = lang === 'ar';

  return (
    <section
      id="guide"
      className="py-16 md:py-24 px-6 bg-white"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-4xl mx-auto space-y-14">

        {/* Section Header */}
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-gov-primary font-arabic relative inline-block pb-3">
            {isRtl ? "دليل الاستخدام" : "Guide d'utilisation"}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gov-accent-gold rounded"></span>
          </h2>
          <p className="text-xs sm:text-sm text-gov-text-secondary font-medium font-arabic">
            {isRtl
              ? "اتبع هذه الخطوات البسيطة لتقديم شكايتك ومتابعة حالتها"
              : "Suivez ces etapes simples pour deposer votre reclamation et suivre son avancement"
            }
          </p>
        </header>

        {/* Steps Timeline */}
        <div className="relative">
          {/* Vertical Timeline Line */}
          <div className={`absolute top-0 bottom-0 w-px bg-gov-surface-border ${isRtl ? 'right-[23px] md:right-[31px]' : 'left-[23px] md:left-[31px]'}`}></div>

          <div className="space-y-8">
            {guideSteps.map((step, index) => {
              const title = isRtl ? step.titleAr : step.titleFr;
              const desc = isRtl ? step.descAr : step.descFr;
              const number = isRtl ? step.numberAr : step.numberFr;

              return (
                <article key={index} className="relative flex gap-5 md:gap-7 group">
                  {/* Step Node */}
                  <div className="relative z-10 shrink-0">
                    <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl ${accentColors[index]} text-gov-text-inverse flex items-center justify-center shadow-md group-hover:scale-105 transition-transform duration-200`}>
                      {stepIcons[index]}
                    </div>
                  </div>

                  {/* Step Content */}
                  <div className="flex-1 pb-2">
                    <div className="bg-[#FAF8F2] border border-gov-surface-border rounded-lg p-5 group-hover:border-gov-accent-gold/30 group-hover:shadow-subtle transition-all duration-200">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold tracking-widest ${index % 2 === 0 ? 'text-gov-primary' : 'text-gov-accent-gold'}`}>
                          {isRtl ? `الخطوة ${number}` : `ETAPE ${number}`}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-gov-text-primary font-arabic mb-2">
                        {title}
                      </h3>
                      <p className="text-xs text-gov-text-secondary leading-relaxed font-medium font-arabic">
                        {desc}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Call to Action */}
        <footer className="text-center pt-4">
          <div className="bg-gov-primary/[0.03] border border-gov-primary/10 rounded-lg p-8 space-y-5">
            <h3 className="text-lg font-bold text-gov-primary font-arabic">
              {isRtl ? "هل انت مستعد لتقديم شكايتك؟" : "Pret a deposer votre reclamation ?"}
            </h3>
            <p className="text-xs text-gov-text-secondary font-medium max-w-lg mx-auto font-arabic">
              {isRtl
                ? "ابدا الان واتبع الخطوات المذكورة اعلاه. العملية بسيطة وسريعة ولا تتجاوز بضع دقائق."
                : "Commencez maintenant et suivez les etapes decrites ci-dessus. La procedure est simple, rapide et ne prend que quelques minutes."
              }
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={onOpenComplaint}
                className="bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse font-bold text-sm py-3 px-7 rounded-md transition-colors duration-200 flex items-center gap-2 shadow-sm font-arabic"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                {isRtl ? "تقديم شكاية" : "Deposer une reclamation"}
              </button>
              <button
                onClick={onOpenTrack}
                className="border-2 border-gov-primary text-gov-primary hover:bg-gov-surface-alt font-bold text-sm py-3 px-7 rounded-md transition-colors duration-200 flex items-center gap-2 font-arabic"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                {isRtl ? "تتبع شكايتي" : "Suivre ma reclamation"}
              </button>
            </div>
          </div>
        </footer>

      </div>
    </section>
  );
}
