"use client";

import React, { useState } from 'react';
import { Language } from '../lib/translations';

interface FAQProps {
  lang: Language;
}

interface FAQItem {
  questionFr: string;
  questionAr: string;
  answerFr: string;
  answerAr: string;
}

const faqData: FAQItem[] = [
  {
    questionFr: "Comment puis-je deposer une reclamation ?",
    questionAr: "كيف يمكنني تقديم شكاية؟",
    answerFr: "Cliquez sur le bouton \"Deposer une reclamation\" dans la barre de navigation ou sur la page d'accueil. Remplissez le formulaire en trois etapes : informations personnelles, details de la reclamation, puis joignez les pieces justificatives. Vous recevrez un numero de reference unique pour suivre votre dossier.",
    answerAr: "انقر على زر \"تقديم شكاية\" في شريط التنقل أو في الصفحة الرئيسية. قم بملء الاستمارة عبر ثلاث خطوات: المعلومات الشخصية، تفاصيل الشكاية، ثم إرفاق الوثائق الداعمة. ستحصل على رقم مرجع فريد لتتبع ملفك."
  },
  {
    questionFr: "Comment suivre l'etat de ma reclamation ?",
    questionAr: "كيف أتتبع حالة شكايتي؟",
    answerFr: "Utilisez le bouton \"Suivre ma reclamation\" et saisissez votre numero de reference (format : CIT-2026-XXXX). Le systeme affichera l'etat actuel de votre dossier ainsi que les differentes etapes de son traitement.",
    answerAr: "استخدم زر \"تتبع شكايتي\" وأدخل رقم المرجع الخاص بك (الصيغة: CIT-2026-XXXX). سيعرض النظام الحالة الحالية لملفك ومراحل معالجته المختلفة."
  },
  {
    questionFr: "Quels documents puis-je joindre a ma reclamation ?",
    questionAr: "ما هي الوثائق التي يمكنني إرفاقها بشكايتي؟",
    answerFr: "Vous pouvez joindre des fichiers aux formats PDF, PNG et JPG. La taille maximale autorisee par fichier est de 5 Mo. Ces documents servent de pieces justificatives pour appuyer votre reclamation.",
    answerAr: "يمكنك إرفاق ملفات بصيغ PDF وPNG وJPG. الحجم الأقصى المسموح به لكل ملف هو 5 ميغابايت. تُستخدم هذه الوثائق كأدلة داعمة لتعزيز شكايتك."
  },
  {
    questionFr: "Mes donnees personnelles sont-elles protegees ?",
    questionAr: "هل بياناتي الشخصية محمية؟",
    answerFr: "Oui, toutes les donnees sont traitees conformement a la legislation marocaine relative a la protection des donnees personnelles (Loi 09-08). Les informations soumises sont chiffrees et accessibles uniquement aux administrations competentes dans le cadre du traitement de votre reclamation.",
    answerAr: "نعم، تتم معالجة جميع البيانات وفقاً للتشريع المغربي المتعلق بحماية المعطيات الشخصية (القانون 09-08). المعلومات المقدمة مشفرة ولا يمكن الوصول إليها إلا من طرف الإدارات المختصة في إطار معالجة شكايتك."
  },
  {
    questionFr: "Quel est le delai de traitement d'une reclamation ?",
    questionAr: "ما هي مدة معالجة الشكاية؟",
    answerFr: "Le delai moyen de reponse est inferieur a 48 heures pour un premier retour. Le traitement complet depend de la nature et de la complexite de la reclamation ainsi que de l'administration concernee.",
    answerAr: "متوسط وقت الرد الأولي أقل من 48 ساعة. تعتمد المعالجة الكاملة على طبيعة الشكاية ومدى تعقيدها والإدارة المعنية بها."
  },
  {
    questionFr: "Puis-je modifier ma reclamation apres soumission ?",
    questionAr: "هل يمكنني تعديل شكايتي بعد إرسالها؟",
    answerFr: "Une fois la reclamation soumise, elle ne peut pas etre modifiee directement. Cependant, vous pouvez deposer une nouvelle reclamation en precisant qu'il s'agit d'un complement ou d'une correction de votre precedent dossier en mentionnant le numero de reference initial.",
    answerAr: "بمجرد إرسال الشكاية، لا يمكن تعديلها مباشرة. ومع ذلك، يمكنك تقديم شكاية جديدة مع الإشارة إلى أنها تكملة أو تصحيح لملفك السابق مع ذكر رقم المرجع الأصلي."
  },
  {
    questionFr: "Qui peut deposer une reclamation sur cette plateforme ?",
    questionAr: "من يمكنه تقديم شكاية على هذه المنصة؟",
    answerFr: "Tout citoyen marocain disposant d'une Carte d'Identite Nationale (CIN) valide peut deposer une reclamation. La plateforme est accessible a tous les citoyens sans distinction.",
    answerAr: "يمكن لأي مواطن مغربي يحمل بطاقة تعريف وطنية صالحة تقديم شكاية. المنصة متاحة لجميع المواطنين دون تمييز."
  },
  {
    questionFr: "Comment telecharger le recu de ma reclamation ?",
    questionAr: "كيف أقوم بتحميل إيصال شكايتي؟",
    answerFr: "Apres la soumission reussie de votre reclamation, un bouton \"Telecharger le recu\" apparait sur l'ecran de confirmation. Ce document PDF contient votre numero de reference, les details de votre reclamation et fait office de preuve de depot officielle.",
    answerAr: "بعد إرسال شكايتك بنجاح، سيظهر زر \"تحميل الإيصال\" على شاشة التأكيد. تحتوي هذه الوثيقة بصيغة PDF على رقم المرجع الخاص بك وتفاصيل شكايتك وتعتبر إثبات إيداع رسمي."
  }
];

export default function FAQ({ lang }: FAQProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const isRtl = lang === 'ar';

  const toggleItem = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section
      id="faq"
      className="py-16 md:py-24 px-6 bg-white"
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      <div className="max-w-3xl mx-auto space-y-10">

        {/* Section Header */}
        <header className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black text-gov-primary font-arabic relative inline-block pb-3">
            {isRtl ? "الاسئلة الشائعة" : "Questions Frequentes"}
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gov-accent-gold rounded"></span>
          </h2>
          <p className="text-xs sm:text-sm text-gov-text-secondary font-medium font-arabic">
            {isRtl
              ? "اجوبة على الاسئلة الاكثر شيوعاً حول استخدام البوابة وتقديم الشكايات"
              : "Retrouvez les reponses aux questions les plus courantes concernant l'utilisation de la plateforme"
            }
          </p>
        </header>

        {/* FAQ Accordion */}
        <div className="space-y-3" role="list">
          {faqData.map((item, index) => {
            const isOpen = openIndex === index;
            const question = isRtl ? item.questionAr : item.questionFr;
            const answer = isRtl ? item.answerAr : item.answerFr;

            return (
              <article
                key={index}
                className={`border rounded-lg overflow-hidden transition-colors duration-200 ${
                  isOpen
                    ? 'border-gov-primary/30 bg-gov-primary/[0.02]'
                    : 'border-gov-surface-border bg-[#FAF8F2] hover:border-gov-accent-gold/30'
                }`}
                role="listitem"
              >
                <button
                  onClick={() => toggleItem(index)}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left transition-colors duration-200"
                  aria-expanded={isOpen}
                  id={`faq-question-${index}`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className={`shrink-0 w-7 h-7 rounded-md flex items-center justify-center text-xs font-bold transition-colors duration-200 ${
                      isOpen
                        ? 'bg-gov-primary text-gov-text-inverse'
                        : 'bg-gov-surface-border/60 text-gov-text-secondary'
                    }`}>
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className={`text-sm font-bold font-arabic transition-colors duration-200 ${
                      isOpen ? 'text-gov-primary' : 'text-gov-text-primary'
                    }`}>
                      {question}
                    </span>
                  </span>

                  <svg
                    className={`w-5 h-5 shrink-0 text-gov-text-secondary transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div
                  className={`grid transition-[grid-template-rows] duration-200 ${
                    isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                  role="region"
                  aria-labelledby={`faq-question-${index}`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5">
                      <div className={`${isRtl ? 'pr-10' : 'pl-10'}`}>
                        <div className="w-full h-px bg-gov-surface-border mb-4"></div>
                        <p className="text-xs text-gov-text-secondary leading-relaxed font-medium font-arabic">
                          {answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Contact Prompt */}
        <footer className="text-center pt-4">
          <div className="inline-flex items-center gap-3 bg-gov-accent-goldMuted border border-gov-accent-gold/20 rounded-lg px-6 py-3">
            <svg className="w-5 h-5 text-gov-accent-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-gov-text-primary font-medium font-arabic">
              {isRtl
                ? "لم تجد اجابة لسؤالك؟ تواصل معنا عبر البريد الالكتروني: contact@citizen.gov.ma"
                : "Vous n'avez pas trouve de reponse ? Contactez-nous a : contact@citizen.gov.ma"
              }
            </p>
          </div>
        </footer>

      </div>
    </section>
  );
}
