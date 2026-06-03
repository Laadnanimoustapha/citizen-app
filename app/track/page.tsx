"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import ComplaintModal from '../../components/ComplaintModal';
import { translations, Language } from '../../lib/translations';
import {
  consumeComplaintIntentFromUrl,
  getCitizenSessionEmail,
  getComplaintLoginHref,
} from '../../lib/clientAuth';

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

export default function TrackPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>('fr');
  const [isComplaintOpen, setIsComplaintOpen] = useState(false);
  const [complaintEmail, setComplaintEmail] = useState('');
  const [mounted, setMounted] = useState(false);

  const [refInput, setRefInput] = useState('');
  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [decisionAccessValue, setDecisionAccessValue] = useState('');
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionError, setDecisionError] = useState('');
  const t = translations[lang];
  const isRtl = lang === 'ar';

  const handleOpenComplaint = () => {
    const email = getCitizenSessionEmail();

    if (!email) {
      router.push(getComplaintLoginHref());
      return;
    }

    setComplaintEmail(email);
    setIsComplaintOpen(true);
  };

  const handleSearch = async (reference: string, currentLang: Language = lang) => {
    if (!reference.trim()) return;

    setLoading(true);
    setSearched(true);
    setDecisionAccessValue('');
    setDecisionError('');

    try {
      const response = await fetch(`/api/complaints/track/${reference.toUpperCase().trim()}`);
      if (!response.ok) {
        setComplaint(null);
        setLoading(false);
        return;
      }

      const result = await response.json();
      if (result.success && result.data) {
        setComplaint({
          ref: result.data.reference_number,
          fullName: result.data.full_name,
          cin: '', // CIN not returned publicly for security
          phone: '',
          email: result.data.email || '',
          compType: result.data.complaint_type,
          ministry: result.data.ministry,
          description: result.data.description,
          date: new Date(result.data.created_at).toLocaleDateString(currentLang === 'ar' ? 'ar-MA' : 'fr-FR'),
          status: result.data.status,
        });
      } else {
        setComplaint(null);
      }
    } catch (error) {
      console.error("Tracking search error:", error);
      setComplaint(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadDecisionPdf = async (overrideValue?: string) => {
    const accessValue = overrideValue || decisionAccessValue;
    if (!complaint || !accessValue.trim()) return;

    setDecisionLoading(true);
    setDecisionError('');

    try {
      const response = await fetch(`/api/complaints/track/${complaint.ref}/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ verificationValue: accessValue.trim() }),
      });

      if (!response.ok) {
        setDecisionError(
          isRtl
            ? 'تعذر التحقق من هويتك. يرجى إدخال البريد الإلكتروني أو رقم البطاقة الوطنية المستعمل عند الإيداع.'
            : "Verification impossible. Entrez l'e-mail ou le CIN utilise lors du depot."
        );
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `decision_cloture_${complaint.ref}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Decision PDF download error:", error);
      setDecisionError(
        isRtl
          ? 'حدث خطأ أثناء تحميل القرار الرسمي. يرجى المحاولة مرة أخرى.'
          : 'Une erreur est survenue pendant le telechargement de la decision officielle.'
      );
    } finally {
      setDecisionLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    
    // Check if the user is an admin
    const userRole = sessionStorage.getItem('ecitizen_user_role');
    if (userRole === 'admin') {
      router.push('/admin');
      return;
    }

    const savedLang = localStorage.getItem('citizen_portal_lang') as Language;
    if (savedLang) setLang(savedLang);

    // Check if there is a ref query parameter in the URL
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');
    if (refParam) {
      setRefInput(refParam);
      handleSearch(refParam, savedLang || 'fr');
    }

    const shouldOpenComplaint = params.get('complaint') === '1';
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

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Update the URL parameter silently
    const newUrl = `${window.location.pathname}?ref=${refInput.toUpperCase().trim()}`;
    window.history.pushState({ path: newUrl }, '', newUrl);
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
    <div className="min-h-screen flex flex-col bg-[#FAF8F2] selection:bg-gov-accent-gold selection:text-[#083D30]">
      <Header
        lang={lang}
        setLang={setLang}
        onOpenComplaint={handleOpenComplaint}
        onOpenTrack={() => {}}
      />

      <main className="flex-1">
        {/* Page Banner */}
        <div
          className="bg-gov-primary border-b-2 border-gov-accent-gold py-10 px-6"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div className="max-w-7xl mx-auto">
            <nav className="flex items-center gap-2 text-white/60 text-xs font-medium mb-4" aria-label="Breadcrumb">
              <a href="/" className="hover:text-white transition-colors">
                {isRtl ? 'الرئيسية' : 'Accueil'}
              </a>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isRtl ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"} />
              </svg>
              <span className="text-gov-accent-gold font-bold">
                {t.trackComplaint}
              </span>
            </nav>

            <h1 className="text-2xl sm:text-3xl font-black text-white font-arabic leading-tight">
              {t.trackTitle}
            </h1>
            <p className="text-white/70 text-sm mt-2 font-medium font-arabic">
              {isRtl
                ? 'أدخل رقم المرجع لتتبع حالة معالجة شكايتكم ومراحل تقدمها بالكامل'
                : 'Suivez le statut et l\'avancement de votre réclamation en temps réel.'
              }
            </p>
          </div>
        </div>

        {/* Tracking Container */}
        <div className="max-w-7xl mx-auto px-6 py-10" dir={isRtl ? 'rtl' : 'ltr'}>
          <div className="bg-white border border-gov-surface-border shadow-panel rounded-lg overflow-hidden flex flex-col">
            
            {/* Search Panel */}
            <div className="bg-gov-surface-alt p-6 md:p-8 border-b border-gov-surface-border">
              <form onSubmit={onFormSubmit} className="flex flex-col md:flex-row gap-3">
                <input 
                  type="text"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder={t.trackPlaceholder}
                  className="flex-1 px-4 py-3 border border-gov-surface-border rounded-md bg-white focus:outline-none focus:border-gov-primary text-sm font-semibold tracking-wide font-mono shadow-sm"
                />
                <button 
                  type="submit"
                  disabled={loading || !refInput.trim()}
                  className="bg-gov-primary hover:bg-gov-primary-hover disabled:bg-gov-primary/50 text-gov-text-inverse px-8 py-3 rounded-md font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow border-b-2 border-gov-primary-dark"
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
              
            </div>

            {/* Content & Results Panel */}
            <div className="p-6 md:p-8 min-h-[300px]">
              {loading ? (
                <div className="h-full flex flex-col items-center justify-center text-gov-text-secondary space-y-4 py-12">
                  <div className="w-10 h-10 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
                  <p className="text-xs font-semibold">{t.trackLoading}</p>
                </div>
              ) : searched ? (
                complaint ? (
                  (() => {
                    const currentUserEmail = getCitizenSessionEmail();
                    const isAuthorized = !!(currentUserEmail && complaint.email && currentUserEmail.toLowerCase() === complaint.email.toLowerCase());
                    
                    return (
                  <div className="animate-scale-up space-y-6">
                    {/* Status Header Badge */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gov-surface-border pb-5">
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-gov-text-secondary">{isRtl ? 'الرقم المرجعي' : 'Numéro de Référence'}</span>
                        <h3 className="text-xl font-extrabold text-gov-primary font-mono tracking-wide">{complaint.ref}</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gov-text-secondary font-medium font-arabic">{t.trackStatus}</span>
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold font-arabic ${
                          complaint.status === 'resolved' 
                            ? 'bg-gov-primary/10 text-gov-primary border border-gov-primary/25' 
                            : complaint.status === 'review'
                              ? 'bg-gov-accent-gold/15 text-gov-accent-gold border border-gov-accent-gold/30'
                              : 'bg-gov-navy/10 text-gov-navy border border-gov-navy/20'
                        }`}>
                          {complaint.status === 'resolved' ? t.statusResolved : complaint.status === 'review' ? t.statusReview : t.statusSubmitted}
                        </span>
                      </div>
                    </div>

                    {/* Two Column Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

                      {/* LEFT: Complaint Details + Summary */}
                      <div className="lg:col-span-3 space-y-6">
                        <div className="bg-gov-surface-alt border border-gov-surface-border rounded-lg p-5 grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                          <div>
                            <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelFullName}</span>
                            <span className="font-bold text-gov-text-primary">
                              {isAuthorized ? complaint.fullName : (isRtl ? '*** مخفي للسرية ***' : '*** Confidentiel ***')}
                            </span>
                          </div>
                          <div>
                            <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelCompMinistry}</span>
                            <span className="font-bold text-gov-text-primary">{complaint.ministry}</span>
                          </div>
                          <div>
                            <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{t.labelCompType}</span>
                            <span className="font-bold text-gov-text-primary">{complaint.compType}</span>
                          </div>
                          <div>
                            <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{isRtl ? 'تاريخ التقديم' : 'Date de Dépôt'}</span>
                            <span className="font-bold text-gov-text-primary">{complaint.date}</span>
                          </div>
                          <div className="md:col-span-2 border-t border-gov-surface-border/60 pt-4 mt-2">
                            <span className="text-xs text-gov-text-secondary font-medium block mb-0.5">{isRtl ? 'موضوع الشكاية' : 'Détails'}</span>
                            <p className="text-xs text-gov-text-primary leading-relaxed bg-white p-4 border border-gov-surface-border rounded mt-1.5 whitespace-pre-line shadow-sm">
                              {isAuthorized ? complaint.description : (isRtl ? 'محتوى الشكاية محمي للسرية ولا يمكن الاطلاع عليه إلا من طرف صاحب الشكاية.' : 'Le contenu de la réclamation est confidentiel et réservé uniquement à son auteur.')}
                            </p>
                          </div>
                        </div>

                        {/* QR Code Share */}
                        <div className="flex flex-col sm:flex-row items-center gap-5 p-5 bg-gov-surface-alt border border-gov-surface-border rounded-lg">
                          <div className="shrink-0 flex flex-col items-center gap-2">
                            <span className="text-[10px] uppercase tracking-widest font-bold text-gov-text-secondary">
                              {isRtl ? 'امسح للتتبع' : 'Scanner pour suivre'}
                            </span>
                            <div className="p-2 bg-white border border-gov-surface-border rounded-lg shadow-sm">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&margin=4&data=${encodeURIComponent(
                                  `${typeof window !== 'undefined' ? window.location.origin : ''}/track?ref=${complaint.ref}`
                                )}`}
                                alt={`QR Code ${complaint.ref}`}
                                width={120}
                                height={120}
                                className="rounded"
                              />
                            </div>
                          </div>
                          <div className="flex flex-col gap-2 text-center sm:text-left rtl:sm:text-right">
                            <span className="text-xs font-bold text-gov-text-primary font-arabic">
                              {isRtl ? 'شارك رابط التتبع' : 'Partager le lien de suivi'}
                            </span>
                            <p className="text-[11px] text-gov-text-secondary leading-relaxed max-w-xs">
                              {isRtl
                                ? 'امسح رمز QR هذا للوصول الفوري إلى صفحة تتبع هذه الشكاية من أي جهاز.'
                                : 'Scannez ce QR code pour accéder directement au suivi de cette réclamation depuis n\'importe quel appareil.'}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <code className="text-[10px] bg-white border border-gov-surface-border px-2 py-1 rounded font-mono text-gov-primary tracking-wide flex-1 truncate">
                                {typeof window !== 'undefined' ? window.location.origin : ''}/track?ref={complaint.ref}
                              </code>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(`${window.location.origin}/track?ref=${complaint.ref}`);
                                }}
                                className="shrink-0 p-1.5 border border-gov-surface-border hover:border-gov-accent-gold/50 hover:bg-gov-accent-goldMuted rounded text-gov-text-secondary hover:text-gov-primary transition-colors"
                                title={isRtl ? 'نسخ الرابط' : 'Copier le lien'}
                              >
                                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT: Timeline */}
                      <div className="lg:col-span-2 space-y-6">
                        <h4 className="text-sm font-black text-gov-primary border-l-4 border-gov-accent-gold pl-2.5 font-arabic rtl:border-l-0 rtl:border-r-4 rtl:pr-2.5">
                          {isRtl ? 'سجل تتبع المعاملة' : 'Historique de Traitement'}
                        </h4>

                        <div className="relative pl-6 rtl:pl-0 rtl:pr-6 border-l-2 border-gov-surface-border rtl:border-l-0 rtl:border-r-2 space-y-8">
                          {/* Milestone 1: Submitted */}
                          <div className="relative">
                            <span className={`absolute top-1 -left-[32px] rtl:-left-auto rtl:-right-[32px] w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                              getStepStatus(1, complaint.status) === 'completed' || getStepStatus(1, complaint.status) === 'active'
                                ? 'bg-gov-primary border-gov-accent-gold text-white'
                                : 'bg-white border-gov-surface-border text-gov-text-secondary'
                            }`}>
                              <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                            </span>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-gov-text-primary">{t.trackSubmitted}</span>
                                <span className="text-[10px] text-gov-text-secondary font-mono bg-gov-surface-border/50 px-2 py-0.5 rounded">{complaint.date}</span>
                              </div>
                              <p className="text-xs text-gov-text-secondary leading-relaxed">
                                {isRtl ? 'تم استلام الشكاية وتوثيقها بمرجع البوابة الإلكترونية وتوجيهها آلياً للوزارة المعنية.' : 'La réclamation a été reçue, enregistrée avec sa référence et transmise automatiquement au ministère compétent.'}
                              </p>
                            </div>
                          </div>

                          {/* Milestone 2: Review */}
                          <div className="relative">
                            <span className={`absolute top-1 -left-[32px] rtl:-left-auto rtl:-right-[32px] w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                              getStepStatus(2, complaint.status) === 'completed'
                                ? 'bg-gov-primary border-gov-accent-gold text-white'
                                : getStepStatus(2, complaint.status) === 'active'
                                  ? 'bg-gov-accent-gold border-gov-accent-gold text-white animate-pulse'
                                  : 'bg-white border-gov-surface-border text-gov-text-secondary'
                            }`}>
                              <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                            </span>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-gov-text-primary">{t.trackUnderReview}</span>
                                {complaint.status !== 'submitted' && (
                                  <span className="text-[10px] text-gov-text-secondary font-mono bg-gov-surface-border/50 px-2 py-0.5 rounded">{complaint.date}</span>
                                )}
                              </div>
                              <p className="text-xs text-gov-text-secondary leading-relaxed">
                                {isRtl ? 'الشكاية تخضع للمراجعة الإدارية والتحقيق في الوقائع من قبل اللجنة المختصة.' : 'La réclamation est en cours de révision administrative et d\'analyse des faits par le service compétent.'}
                              </p>
                            </div>
                          </div>

                          {/* Milestone 3: Resolved */}
                          <div className="relative">
                            <span className={`absolute top-1 -left-[32px] rtl:-left-auto rtl:-right-[32px] w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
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
                                  <span className="text-[10px] text-gov-text-secondary font-mono bg-gov-surface-border/50 px-2 py-0.5 rounded">{complaint.date}</span>
                                )}
                              </div>
                              <p className="text-xs text-gov-text-secondary leading-relaxed">
                                {isRtl ? 'تمت معالجة الشكاية وإصدار التوضيحات والقرارات اللازمة وإشعار المشتكي.' : 'La réclamation a été traitée avec succès. Les explications et décisions requises ont été transmises au citoyen.'}
                              </p>
                              {complaint.status === 'resolved' && (
                                <div className="mt-2.5 flex flex-col gap-3 rounded border border-emerald-200 bg-emerald-50 p-3">
                                  <div>
                                    <span className="block font-bold text-emerald-700 text-[10px] uppercase mb-1">
                                      {isRtl ? "القرار الرسمي" : "Décision officielle"}
                                    </span>
                                    <p className="text-xs leading-relaxed text-emerald-900">
                                      {isAuthorized 
                                        ? (isRtl ? "يمكنك تحميل القرار الرسمي الخاص بشكايتك بصيغة PDF." : "Vous pouvez télécharger la décision officielle de votre réclamation au format PDF.")
                                        : (isRtl ? "يمكن للجميع التحقق من اكتمال المعالجة. القرار الرسمي والوثائق متاحة فقط لصاحب الشكاية بعد تسجيل الدخول." : "Le dossier est clôturé. La décision officielle est réservée au déclarant après connexion.")}
                                    </p>
                                  </div>

                                  {isAuthorized && (
                                    <div className="flex flex-col sm:flex-row gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleDownloadDecisionPdf(complaint.email)}
                                        disabled={decisionLoading}
                                        className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-600/50 text-white rounded text-xs font-bold transition-all shadow border-b-2 border-emerald-800 w-full sm:w-auto"
                                      >
                                        {decisionLoading ? (
                                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        ) : (
                                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                          </svg>
                                        )}
                                        <span>{isRtl ? "تحميل القرار (PDF)" : "Telecharger le PDF"}</span>
                                      </button>
                                    </div>
                                  )}

                                  {decisionError && (
                                    <p className="text-[11px] font-semibold text-gov-accent-red">
                                      {decisionError}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    </div>
                    );
                  })()
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-12 space-y-4 animate-scale-up">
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
                <div className="flex flex-col items-center justify-center text-center py-12 space-y-4">
                  <svg className="w-16 h-16 text-gov-text-secondary/35 bg-gov-surface-alt p-3.5 rounded-full border border-gov-surface-border" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <p className="text-xs text-gov-text-secondary max-w-xs font-arabic leading-relaxed">
                    {isRtl 
                      ? 'يرجى إدخال رقم المرجع الخاص بشكايتك (مثال: CIT-2026-4169) والضغط على زر البحث لتتبع حالة معالجة ملفكم ومراحل تقدمه.' 
                      : 'Veuillez renseigner votre référence (ex: CIT-2026-4169) et lancer la recherche pour afficher le statut et l\'historique de votre réclamation.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer
        lang={lang}
        onOpenComplaint={handleOpenComplaint}
        onOpenTrack={() => {}}
      />

      <ComplaintModal
        isOpen={isComplaintOpen}
        onClose={() => setIsComplaintOpen(false)}
        lang={lang}
        userEmail={complaintEmail}
      />
    </div>
  );
}
