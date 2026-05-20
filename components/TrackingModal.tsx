"use client";

import React, { useState, useEffect } from 'react';
import { translations, Language } from '../lib/translations';

interface TrackingModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  defaultRef?: string;
}

interface ComplaintRecord {
  ref: string;
  fullName: string;
  cin: string;
  phone: string;
  email: string;
  compType: string;
  ministry: string;
  description: string;
  date: string;
  status: 'submitted' | 'review' | 'resolved';
}

export default function TrackingModal({ isOpen, onClose, lang, defaultRef = '' }: TrackingModalProps) {
  const [refInput, setRefInput] = useState(defaultRef);
  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (isOpen && defaultRef) {
      setRefInput(defaultRef);
      handleSearch(defaultRef);
    } else if (isOpen) {
      setRefInput('');
      setComplaint(null);
      setSearched(false);
    }
  }, [isOpen, defaultRef]);

  if (!isOpen) return null;

  const t = translations[lang];
  const isRtl = lang === 'ar';

  const handleSearch = (reference: string) => {
    if (!reference.trim()) return;

    setLoading(true);
    setSearched(true);

    setTimeout(() => {
      // 1. Search in localStorage
      const stored = localStorage.getItem('citizen_complaints');
      const list: ComplaintRecord[] = stored ? JSON.parse(stored) : [];
      const found = list.find((c) => c.ref.toUpperCase() === reference.toUpperCase().trim());

      if (found) {
        setComplaint(found);
      } else {
        // 2. Fallbacks for demonstration
        const refUpper = reference.toUpperCase().trim();
        if (refUpper === 'CIT-2026-1944') {
          setComplaint({
            ref: 'CIT-2026-1944',
            fullName: isRtl ? 'أنس التازي' : 'Anas Tazi',
            cin: 'CD998811',
            phone: '0661223344',
            email: 'anas.tazi@mail.com',
            compType: isRtl ? 'تأخر إداري' : 'Retard Administratif',
            ministry: t.optMinistry1,
            description: isRtl ? 'تأخر في تسليم شهادة رخصة البناء لأكثر من شهرين.' : 'Retard dans la délivrance du permis d\'habiter depuis plus de 2 mois.',
            date: '10/05/2026',
            status: 'resolved',
          });
        } else if (refUpper === 'CIT-2026-8800') {
          setComplaint({
            ref: 'CIT-2026-8800',
            fullName: isRtl ? 'فاطمة الزهراء العلوي' : 'Fatima Zahra Alaoui',
            cin: 'AE554433',
            phone: '0665778899',
            email: 'f.alaoui@mail.com',
            compType: isRtl ? 'جودة الخدمة' : 'Qualité de Service',
            ministry: t.optMinistry2,
            description: isRtl ? 'انتظار طويل جداً في مصلحة المستعجلات بمستشفى ابن سينا بالرباط.' : 'Temps d\'attente excessif aux urgences de l\'hôpital Ibn Sina.',
            date: '18/05/2026',
            status: 'review',
          });
        } else {
          setComplaint(null);
        }
      }
      setLoading(false);
    }, 800);
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(refInput);
  };

  // Get status steps classes and checkmarks
  const getStepStatus = (stepIndex: number, currentStatus?: 'submitted' | 'review' | 'resolved') => {
    if (!currentStatus) return 'pending';
    
    const statusMap = {
      submitted: 1,
      review: 2,
      resolved: 3,
    };
    
    const currentStepIndex = statusMap[currentStatus];
    
    if (currentStepIndex > stepIndex) return 'completed';
    if (currentStepIndex === stepIndex) return 'active';
    return 'pending';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-2xl bg-white border border-gov-surface-border shadow-panel rounded-lg overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {/* Modal Header */}
        <div className="bg-gov-primary text-gov-text-inverse px-6 py-4 flex items-center justify-between border-b-2 border-gov-accent-gold">
          <h2 className="text-lg font-bold font-arabic tracking-wide flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-gov-accent-gold rounded-full inline-block"></span>
            {t.srvTrackTitle}
          </h2>
          <button 
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
            aria-label={t.close}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search Panel */}
        <div className="bg-gov-surface-alt p-6 border-b border-gov-surface-border">
          <form onSubmit={onFormSubmit} className="flex flex-col md:flex-row gap-3">
            <input 
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder={t.trackPlaceholder}
              className="flex-1 px-4 py-2.5 border border-gov-surface-border rounded-md bg-white focus:outline-none focus:border-gov-primary text-sm font-semibold tracking-wide font-mono"
            />
            <button 
              type="submit"
              disabled={loading || !refInput.trim()}
              className="bg-gov-primary hover:bg-gov-primary-hover disabled:bg-gov-primary/50 text-gov-text-inverse px-6 py-2.5 rounded-md font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>{t.trackLoading}</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <span className="font-arabic">{t.trackSearchBtn}</span>
                </>
              )}
            </button>
          </form>
          
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-gov-text-secondary">
            <span className="font-medium">{isRtl ? 'أرقام مرجعية تجريبية:' : 'Références de test:'}</span>
            <button 
              onClick={() => { setRefInput('CIT-2026-1944'); handleSearch('CIT-2026-1944'); }}
              className="font-mono text-gov-primary hover:underline hover:text-gov-primary-hover font-bold"
            >
              CIT-2026-1944 (Resolved)
            </button>
            <span className="opacity-50">|</span>
            <button 
              onClick={() => { setRefInput('CIT-2026-8800'); handleSearch('CIT-2026-8800'); }}
              className="font-mono text-gov-primary hover:underline hover:text-gov-primary-hover font-bold"
            >
              CIT-2026-8800 (Review)
            </button>
          </div>
        </div>

        {/* Content & Results Panel */}
        <div className="flex-1 overflow-y-auto p-6 min-h-[250px]">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center text-gov-text-secondary space-y-3">
              <div className="w-10 h-10 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
              <p className="text-xs font-semibold">{t.trackLoading}</p>
            </div>
          ) : searched ? (
            complaint ? (
              <div className="space-y-6 animate-scale-up">
                {/* Status Header Badge */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gov-surface-border pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-gov-text-secondary">{isRtl ? 'الرقم المرجعي' : 'Numéro de Référence'}</span>
                    <h3 className="text-lg font-extrabold text-gov-primary font-mono tracking-wide">{complaint.ref}</h3>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gov-text-secondary font-medium font-arabic">{t.trackStatus}</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold font-arabic ${
                      complaint.status === 'resolved' 
                        ? 'bg-gov-primary/10 text-gov-primary border border-gov-primary/25' 
                        : complaint.status === 'review'
                          ? 'bg-gov-accent-gold/15 text-gov-accent-gold border border-gov-accent-gold/30'
                          : 'bg-gov-navy/10 text-gov-navy border border-gov-navy/20'
                    }`}>
                      {complaint.status === 'resolved' 
                        ? t.statusResolved 
                        : complaint.status === 'review' 
                          ? t.statusReview 
                          : t.statusSubmitted}
                    </span>
                  </div>
                </div>

                {/* Complaint Summary Table */}
                <div className="bg-gov-surface-alt border border-gov-surface-border rounded-lg p-4 grid grid-cols-1 md:grid-cols-2 gap-y-3 gap-x-6 text-sm">
                  <div>
                    <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelFullName}</span>
                    <span className="font-semibold text-gov-text-primary">{complaint.fullName}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelCompMinistry}</span>
                    <span className="font-semibold text-gov-text-primary">{complaint.ministry}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelCompType}</span>
                    <span className="font-semibold text-gov-text-primary">{complaint.compType}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{isRtl ? 'تاريخ التقديم' : 'Date de Dépôt'}</span>
                    <span className="font-semibold text-gov-text-primary">{complaint.date}</span>
                  </div>
                  <div className="md:col-span-2 border-t border-gov-surface-border/60 pt-3 mt-1">
                    <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{isRtl ? 'موضوع الشكاية' : 'Détails'}</span>
                    <p className="text-xs text-gov-text-primary leading-relaxed bg-white p-2.5 border border-gov-surface-border rounded mt-1 whitespace-pre-line">
                      {complaint.description}
                    </p>
                  </div>
                </div>

                {/* Vertical Timeline */}
                <div className="space-y-4 pt-2">
                  <h4 className="text-sm font-bold text-gov-primary border-l-4 border-gov-accent-gold pl-2 font-arabic rtl:border-l-0 rtl:border-r-4 rtl:pr-2">
                    {isRtl ? 'سجل تتبع المعاملة' : 'Historique de Traitement'}
                  </h4>

                  <div className="relative pl-6 rtl:pl-0 rtl:pr-6 border-l border-gov-surface-border rtl:border-l-0 rtl:border-r space-y-6">
                    {/* Milestone 1: Submitted */}
                    <div className="relative">
                      {/* Circle Indicator */}
                      <span className={`absolute top-1 -left-[31px] rtl:-left-auto rtl:-right-[31px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 ${
                        getStepStatus(1, complaint.status) === 'completed' || getStepStatus(1, complaint.status) === 'active'
                          ? 'bg-gov-primary border-gov-accent-gold text-white'
                          : 'bg-white border-gov-surface-border text-gov-text-secondary'
                      }`}>
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                      </span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gov-text-primary">{t.trackSubmitted}</span>
                          <span className="text-[10px] text-gov-text-secondary font-mono">{complaint.date}</span>
                        </div>
                        <p className="text-xs text-gov-text-secondary leading-relaxed">
                          {isRtl 
                            ? 'تم استلام الشكاية وتوثيقها بمرجع البوابة الإلكترونية وتوجيهها آلياً للوزارة المعنية.' 
                            : 'La réclamation a été reçue, enregistrée avec sa référence et transmise automatiquement au ministère compétent.'}
                        </p>
                      </div>
                    </div>

                    {/* Milestone 2: Review */}
                    <div className="relative">
                      {/* Circle Indicator */}
                      <span className={`absolute top-1 -left-[31px] rtl:-left-auto rtl:-right-[31px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 ${
                        getStepStatus(2, complaint.status) === 'completed'
                          ? 'bg-gov-primary border-gov-accent-gold text-white'
                          : getStepStatus(2, complaint.status) === 'active'
                            ? 'bg-gov-accent-gold border-gov-accent-gold text-white'
                            : 'bg-white border-gov-surface-border text-gov-text-secondary'
                      }`}>
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                      </span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gov-text-primary">{t.trackUnderReview}</span>
                          {complaint.status !== 'submitted' && (
                            <span className="text-[10px] text-gov-text-secondary font-mono">{complaint.date}</span>
                          )}
                        </div>
                        <p className="text-xs text-gov-text-secondary leading-relaxed">
                          {isRtl 
                            ? 'الشكاية تخضع للمراجعة الإدارية والتحقيق في الوقائع من قبل اللجنة المختصة.' 
                            : 'La réclamation est en cours de révision administrative et d\'analyse des faits par le service compétent.'}
                        </p>
                      </div>
                    </div>

                    {/* Milestone 3: Resolved */}
                    <div className="relative">
                      {/* Circle Indicator */}
                      <span className={`absolute top-1 -left-[31px] rtl:-left-auto rtl:-right-[31px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 ${
                        getStepStatus(3, complaint.status) === 'completed' || getStepStatus(3, complaint.status) === 'active'
                          ? 'bg-gov-primary border-gov-accent-gold text-white'
                          : 'bg-white border-gov-surface-border text-gov-text-secondary'
                      }`}>
                        <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                      </span>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-gov-text-primary">{t.trackResolved}</span>
                          {complaint.status === 'resolved' && (
                            <span className="text-[10px] text-gov-text-secondary font-mono">{complaint.date}</span>
                          )}
                        </div>
                        <p className="text-xs text-gov-text-secondary leading-relaxed">
                          {isRtl 
                            ? 'تمت معالجة الشكاية وإصدار التوضيحات والقرارات اللازمة وإشعار المشتكي.' 
                            : 'La réclamation a été traitée avec succès. Les explications et décisions requises ont été transmises au citoyen.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-4 animate-scale-up">
                <div className="w-14 h-14 bg-gov-accent-redBg border border-gov-accent-red/20 rounded-full flex items-center justify-center text-gov-accent-red">
                  <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-gov-accent-red font-arabic">{isRtl ? 'لم يتم العثور على نتائج' : 'Référence Introuvable'}</h4>
                  <p className="text-xs text-gov-text-secondary max-w-sm leading-relaxed">
                    {t.trackNotFound}
                  </p>
                </div>
              </div>
            )
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center py-6 space-y-3">
              <svg className="w-12 h-12 text-gov-text-secondary/30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-xs text-gov-text-secondary max-w-xs font-arabic">
                {isRtl 
                  ? 'يرجى إدخال رقم المرجع والضغط على زر البحث لتتبع حالة معالجة شكايتكم.' 
                  : 'Veuillez renseigner votre référence et lancer la recherche pour afficher le statut de votre réclamation.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
