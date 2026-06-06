"use client";

import React, { useEffect, useState } from 'react';
import { translations, Language } from '../lib/translations';

interface ComplaintModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  userEmail: string;
}

export default function ComplaintModal({ isOpen, onClose, lang, userEmail }: ComplaintModalProps) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [cin, setCin] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [compType, setCompType] = useState('Service Qualité');
  const [subject, setSubject] = useState("health");
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [consent, setConsent] = useState(false);
  const [refNumber, setRefNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copySuccess, setCopySuccess] = useState(false);
  const [pdfBase64, setPdfBase64] = useState('');

  useEffect(() => {
    if (isOpen) {
      setEmail(userEmail);
    }
  }, [isOpen, userEmail]);

  if (!isOpen) return null;

  const t = translations[lang];

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      setFiles((prev) => [...prev, ...selectedFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Strip out the data URI scheme part (e.g., "data:image/png;base64,")
        const base64 = result.includes(',') ? result.split(',')[1] : result;
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent || !userEmail) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      // 1. Convert files to base64
      const filePromises = files.map(async (f) => {
        const b64 = await convertToBase64(f);
        return {
          name: f.name,
          base64: b64
        };
      });
      const base64Files = await Promise.all(filePromises);

      // 2. Send plainte submission request to Next.js proxy route
      const response = await fetch("/api/complaints/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fullName,
          cin,
          phone,
          email: userEmail,
          compType,
          subject,
          description,
          files: base64Files
        })
      });

      if (!response.ok) {
        // Read the actual backend error so we can show it
        let serverError = `Erreur serveur (${response.status})`;
        try {
          const errJson = await response.json();
          serverError = errJson.error || errJson.detail || serverError;
        } catch {}
        throw new Error(serverError);
      }

      const result = await response.json();
      
      if (result.success) {
        setRefNumber(result.reference_number);
        if (result.pdfBase64) {
          setPdfBase64(result.pdfBase64);
        }
        setSubmitting(false);
        setStep(4); // Progress to Success screen only on confirmation from HF
      } else {
        throw new Error(result.error || "Une erreur est survenue");
      }
    } catch (err: any) {
      console.error(err);
      setSubmitError(err.message || (lang === 'ar' ? "حدث خطأ أثناء إرسال الشكاية. يرجى المحاولة مرة أخرى." : "Une erreur est survenue lors de la soumission de la plainte. Veuillez réessayer."));
      setSubmitting(false);
    }
  };


  const copyToClipboard = () => {
    navigator.clipboard.writeText(refNumber);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleDownloadPdf = () => {
    if (!pdfBase64) return;
    const link = document.createElement('a');
    link.href = `data:application/pdf;base64,${pdfBase64}`;
    link.download = `Reçu_${refNumber}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetForm = () => {
    setStep(1);
    setFullName('');
    setCin('');
    setPhone('');
    setEmail(userEmail);
    setCompType('Service Qualité');
    setSubject('health');
    setDescription('');
    setFiles([]);
    setConsent(false);
    setRefNumber('');
    setPdfBase64('');
    setSubmitError(null);
    onClose();
  };

  const isRtl = lang === 'ar';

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
            {t.compTitle}
          </h2>
          <button 
            onClick={resetForm}
            className="text-white/80 hover:text-white transition-colors p-1 rounded-md hover:bg-white/10"
            aria-label={t.close}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Step Indicator (Only if not success screen) */}
        {step < 4 && (
          <div className="bg-gov-surface-alt px-6 py-4 border-b border-gov-surface-border">
            <div className="flex items-center justify-between relative max-w-md mx-auto">
              {/* Progress Line */}
              <div className="absolute top-4 left-0 right-0 h-0.5 bg-gov-surface-border -translate-y-1/2 z-0"></div>
              <div 
                className="absolute top-4 left-0 h-0.5 bg-gov-primary -translate-y-1/2 z-0 transition-all duration-300"
                style={{ 
                  width: step === 1 ? '0%' : step === 2 ? '50%' : '100%',
                  right: isRtl ? '0%' : 'auto',
                  left: isRtl ? 'auto' : '0%'
                }}
              ></div>

              {/* Steps */}
              {[1, 2, 3].map((s) => (
                <div key={s} className="relative z-10 flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                    step >= s 
                      ? 'bg-gov-primary text-gov-text-inverse border-2 border-gov-accent-gold' 
                      : 'bg-white text-gov-text-secondary border-2 border-gov-surface-border'
                  }`}>
                    {s}
                  </div>
                  <span className={`text-xs mt-1.5 font-medium ${step >= s ? 'text-gov-primary font-bold' : 'text-gov-text-secondary'}`}>
                    {s === 1 ? t.compStep1 : s === 2 ? t.compStep2 : t.compStep3}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 1 && (
            <form onSubmit={handleNext} className="space-y-4">
              <h3 className="text-base font-bold text-gov-primary border-b border-gov-surface-border pb-2 mb-4 font-arabic">
                {t.compStep1Title}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelFullName} <span className="text-gov-accent-red">*</span></label>
                  <input 
                    type="text" 
                    required 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm transition-colors duration-200"
                    placeholder={isRtl ? "أدخل الاسم الكامل" : "Ex: Ahmed El Mansouri"}
                  />
                </div>
                
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelCin} <span className="text-gov-accent-red">*</span></label>
                  <input 
                    type="text" 
                    required 
                    value={cin}
                    onChange={(e) => setCin(e.target.value)}
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm transition-colors duration-200"
                    placeholder={isRtl ? "رقم البطاقة الوطنية للتعريف" : "Ex: AB123456"}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelPhone} <span className="text-gov-accent-red">*</span></label>
                  <input 
                    type="tel" 
                    required 
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm transition-colors duration-200"
                    placeholder="06XXXXXXXX / 07XXXXXXXX"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelEmail} <span className="text-gov-accent-red">*</span></label>
                  <input 
                    type="email" 
                    required 
                    value={email}
                    readOnly
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt text-sm text-gov-text-secondary cursor-not-allowed"
                    placeholder="email@example.com"
                  />
                  <span className="text-[10px] text-gov-text-secondary font-medium">
                    {isRtl ? "يتم استعمال بريد حسابك المتصل ولا يمكن تغييره." : "L'e-mail du compte connecte est utilise et ne peut pas etre modifie."}
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-gov-surface-border mt-6">
                <button 
                  type="submit" 
                  className="bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse px-5 py-2 rounded-md font-medium text-sm transition-colors duration-200 flex items-center gap-1.5"
                >
                  {t.next}
                  <svg className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleNext} className="space-y-4">
              <h3 className="text-base font-bold text-gov-primary border-b border-gov-surface-border pb-2 mb-4 font-arabic">
                {t.compStep2Title}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelCompType}</label>
                  <select 
                    value={compType} 
                    onChange={(e) => setCompType(e.target.value)}
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm cursor-pointer transition-colors duration-200"
                  >
                    <option value="Service Qualité">{isRtl ? "جودة الخدمة" : "Qualité de Service"}</option>
                    <option value="Retard Administratif">{isRtl ? "تأخر إداري" : "Retard Administratif"}</option>
                    <option value="Comportement Agent">{isRtl ? "سلوك غير لائق" : "Comportement d'un agent"}</option>
                    <option value="Demande d'information">{isRtl ? "طلب معلومة" : "Demande d'information"}</option>
                    <option value="Autre">{isRtl ? "أخرى" : "Autre"}</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-gov-text-primary">{t.labelCompSubject}</label>
                  <select 
                    value={subject} 
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm cursor-pointer transition-colors duration-200"
                  >
                    <option value="health">{t.optSubjectHealth}</option>
                    <option value="safety">{t.optSubjectSafety}</option>
                    <option value="education">{t.optSubjectEducation}</option>
                    <option value="infrastructure">{t.optSubjectInfrastructure}</option>
                    <option value="environment">{t.optSubjectEnvironment}</option>
                    <option value="transport">{t.optSubjectTransport}</option>
                    <option value="social">{t.optSubjectSocial}</option>
                    <option value="economy">{t.optSubjectEconomy}</option>
                    <option value="urban">{t.optSubjectUrban}</option>
                    <option value="water">{t.optSubjectWater}</option>
                    <option value="consumer">{t.optSubjectConsumer}</option>
                    <option value="admin">{t.optSubjectAdmin}</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-primary">{t.labelCompDesc} <span className="text-gov-accent-red">*</span></label>
                <textarea 
                  required 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full px-3 py-2 border border-gov-surface-border rounded-md bg-gov-surface-alt/50 focus:outline-none focus:border-gov-primary focus:bg-white text-sm transition-colors duration-200 resize-y"
                  placeholder={isRtl ? "يرجى كتابة الشكاية بالتفصيل هنا..." : "Décrivez la situation avec précision..."}
                ></textarea>
              </div>

              <div className="flex justify-between pt-4 border-t border-gov-surface-border mt-6">
                <button 
                  type="button" 
                  onClick={handlePrev}
                  className="border border-gov-surface-border hover:bg-gov-surface-alt text-gov-text-secondary px-5 py-2 rounded-md font-medium text-sm transition-colors duration-200 flex items-center gap-1.5"
                >
                  <svg className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  {t.prev}
                </button>
                <button 
                  type="submit" 
                  className="bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse px-5 py-2 rounded-md font-medium text-sm transition-colors duration-200 flex items-center gap-1.5"
                >
                  {t.next}
                  <svg className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-base font-bold text-gov-primary border-b border-gov-surface-border pb-2 mb-4 font-arabic">
                {t.compStep3Title}
              </h3>
              
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-text-primary">{t.labelAttachments}</label>
                <div className="border-2 border-dashed border-gov-surface-border hover:border-gov-primary rounded-lg p-6 bg-gov-surface-alt/30 hover:bg-gov-surface-alt/60 transition-all duration-300 text-center cursor-pointer relative">
                  <input 
                    type="file" 
                    multiple 
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center">
                    <svg className="w-10 h-10 text-gov-text-secondary/60 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-xs text-gov-text-secondary max-w-sm mx-auto">
                      {t.dragDropText}
                    </p>
                  </div>
                </div>
              </div>

              {/* Uploaded File List */}
              {files.length > 0 && (
                <div className="bg-gov-surface-alt/50 border border-gov-surface-border rounded-md p-3 space-y-2 max-h-36 overflow-y-auto">
                  {files.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-white px-3 py-1.5 border border-gov-surface-border rounded text-xs">
                      <div className="flex items-center gap-2 truncate max-w-[80%]">
                        <svg className="w-4 h-4 text-gov-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span className="truncate">{file.name}</span>
                        <span className="text-[10px] text-gov-text-secondary">({(file.size / 1024 / 1024).toFixed(2)} MB)</span>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => handleRemoveFile(idx)}
                        className="text-gov-accent-red hover:text-gov-accent-red/80 p-1"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Consent Section */}
              <div className="bg-gov-accent-goldMuted border border-gov-accent-gold/30 rounded-md p-4 mt-4">
                <div className="flex items-start gap-3">
                  <input 
                    type="checkbox" 
                    id="consent" 
                    required 
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="w-5 h-5 accent-gov-primary mt-0.5 cursor-pointer"
                  />
                  <label htmlFor="consent" className="text-xs text-gov-text-primary leading-relaxed select-none cursor-pointer">
                    <span className="font-bold block text-gov-primary mb-0.5">{t.labelDeclaration}</span>
                    {t.declarationText}
                  </label>
                </div>
              </div>

              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm mt-4 font-medium flex items-start gap-2">
                  <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>{submitError}</span>
                </div>
              )}

              <div className="flex justify-between pt-4 border-t border-gov-surface-border mt-6">
                <button 
                  type="button" 
                  onClick={handlePrev}
                  className="border border-gov-surface-border hover:bg-gov-surface-alt text-gov-text-secondary px-5 py-2 rounded-md font-medium text-sm transition-colors duration-200 flex items-center gap-1.5"
                >
                  <svg className={`w-4 h-4 ${isRtl ? '' : 'rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  {t.prev}
                </button>
                <button 
                  type="submit" 
                  disabled={!consent || submitting}
                  className="bg-gov-primary hover:bg-gov-primary-hover disabled:bg-gov-primary/50 text-gov-text-inverse px-5 py-2 rounded-md font-medium text-sm transition-colors duration-200 flex items-center gap-1.5 shadow-md"
                >
                  {submitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>...</span>
                    </>
                  ) : (
                    <>
                      <span>{t.submit}</span>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {step === 4 && (
            <div className="flex flex-col items-center justify-center text-center py-6 space-y-5 animate-scale-up">
              <div className="w-16 h-16 bg-gov-primary/10 border-2 border-gov-primary rounded-full flex items-center justify-center text-gov-primary animate-pulse">
                <svg className="w-9 h-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-bold text-gov-primary font-arabic">{t.compSuccessTitle}</h3>
                <p className="text-sm text-gov-text-secondary max-w-md mx-auto leading-relaxed">
                  {t.compSuccessDesc}
                </p>
              </div>

              {/* Reference Display */}
              <div className="w-full max-w-sm bg-gov-surface-alt border border-gov-surface-border rounded-lg p-4 flex flex-col items-center gap-2 mt-2">
                <span className="text-xs text-gov-text-secondary font-medium tracking-wide uppercase">{t.compSuccessRef}</span>
                <span className="text-xl font-extrabold text-gov-primary tracking-wider font-mono">{refNumber}</span>
                <button
                  onClick={copyToClipboard}
                  className="mt-1 text-xs font-semibold text-gov-accent-gold hover:text-gov-accent-gold/80 transition-colors flex items-center gap-1.5"
                >
                  {copySuccess ? (
                    <span className="text-gov-primary">{isRtl ? 'تم النسخ' : 'Copié !'}</span>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span>{t.compSuccessCopy}</span>
                    </>
                  )}
                </button>
                <p className="text-[10px] text-gov-text-secondary mt-1 font-arabic text-center">
                  {isRtl
                    ? 'رمز QR لتتبع الشكاية مدرج في الإيصال القابل للتنزيل'
                    : 'Un QR code de suivi est inclus dans le reçu téléchargeable'}
                </p>
              </div>

              <div className="flex flex-col w-full max-w-xs gap-3 mt-4">
                {pdfBase64 && (
                  <button 
                    onClick={handleDownloadPdf}
                    className="bg-white border-2 border-gov-primary text-gov-primary hover:bg-gov-surface-alt px-6 py-2.5 rounded-md text-sm font-bold transition-colors duration-200 w-full shadow-sm flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    {isRtl ? "تحميل الإيصال" : "Télécharger le reçu"}
                  </button>
                )}
                <button 
                  onClick={resetForm}
                  className="bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse px-6 py-2.5 rounded-md text-sm font-semibold transition-colors duration-200 w-full shadow-md"
                >
                  {t.compSuccessFinish}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
