export type Language = 'fr' | 'ar';

export interface TranslationSet {
  phone: string;
  email: string;
  officeHours: string;
  langLabel: string;
  
  // Navbar
  home: string;
  services: string;
  trackComplaint: string;
  news: string;
  about: string;
  contact: string;
  login: string;
  ctaButton: string;
  logoTitle: string;
  logoSubtitle: string;
  
  // Hero
  heroTag: string;
  heroTitle: string;
  heroDesc: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  
  // Values
  valSecuredTitle: string;
  valSecuredDesc: string;
  valFastTitle: string;
  valFastDesc: string;
  valTransparentTitle: string;
  valTransparentDesc: string;
  valListeningTitle: string;
  valListeningDesc: string;
  
  // Services
  servicesTitle: string;
  servicesSubtitle: string;
  srvFileTitle: string;
  srvFileDesc: string;
  srvFileBtn: string;
  srvTrackTitle: string;
  srvTrackDesc: string;
  srvTrackBtn: string;
  srvRespTitle: string;
  srvRespDesc: string;
  srvRespBtn: string;
  srvPubTitle: string;
  srvPubDesc: string;
  srvPubBtn: string;
  
  // Stats
  statsTitle: string;
  statsProcessed: string;
  statsProcessedVal: string;
  statsSatisfaction: string;
  statsSatisfactionVal: string;
  statsTime: string;
  statsTimeVal: string;
  statsPartners: string;
  statsPartnersVal: string;
  
  // Footer
  footerDesc: string;
  footerAddr: string;
  footerAddrVal: string;
  newsletterTitle: string;
  newsletterDesc: string;
  newsletterPlaceholder: string;
  newsletterBtn: string;
  colPlatform: string;
  colServices: string;
  colInfo: string;
  copyright: string;
  moroccoGov: string;
  accessibility: string;
  
  // Modals
  close: string;
  step: string;
  next: string;
  prev: string;
  submit: string;
  
  // Complaint Modal
  compTitle: string;
  compStep1: string;
  compStep2: string;
  compStep3: string;
  compStep1Title: string;
  compStep2Title: string;
  compStep3Title: string;
  
  labelFullName: string;
  labelCin: string;
  labelPhone: string;
  labelEmail: string;
  
  labelCompType: string;
  labelCompDesc: string;
  labelCompSubject: string;
  optSubjectHealth: string;
  optSubjectSafety: string;
  optSubjectEducation: string;
  optSubjectInfrastructure: string;
  optSubjectEnvironment: string;
  optSubjectTransport: string;
  optSubjectSocial: string;
  optSubjectEconomy: string;
  optSubjectUrban: string;
  optSubjectWater: string;
  optSubjectConsumer: string;
  optSubjectAdmin: string;
  
  labelAttachments: string;
  dragDropText: string;
  labelDeclaration: string;
  declarationText: string;
  
  compSuccessTitle: string;
  compSuccessDesc: string;
  compSuccessRef: string;
  compSuccessCopy: string;
  compSuccessFinish: string;
  
  // Tracking Modal
  trackTitle: string;
  trackPlaceholder: string;
  trackSearchBtn: string;
  trackLoading: string;
  trackNotFound: string;
  
  trackStatus: string;
  trackCreated: string;
  trackSubmitted: string;
  trackUnderReview: string;
  trackResolved: string;
  
  statusSubmitted: string;
  statusReview: string;
  statusResolved: string;
}

export const translations: Record<Language, TranslationSet> = {
  fr: {
    phone: "080 100 47 47",
    email: "contact@citizen.gov.ma",
    officeHours: "Lun - Ven: 8h30 - 16h30",
    langLabel: "العربية",
    
    home: "Accueil",
    services: "Services",
    trackComplaint: "Suivre ma réclamation",
    news: "Actualités",
    about: "À propos",
    contact: "Contact",
    login: "Se connecter",
    ctaButton: "Déposer une réclamation",
    logoTitle: "E-CITIZEN",
    logoSubtitle: "Votre voix, notre engagement",
    
    heroTag: "PLATEFORME OFFICIELLE",
    heroTitle: "Déposez votre réclamation, nous agissons pour vous.",
    heroDesc: "Un service public simple, transparent et sécurisé pour soumettre vos réclamations et suivre leur traitement en toute confiance.",
    heroCtaPrimary: "Déposer une réclamation",
    heroCtaSecondary: "Suivre ma réclamation",
    
    valSecuredTitle: "Sécurisé",
    valSecuredDesc: "Vos données sont protégées",
    valFastTitle: "Rapide",
    valFastDesc: "Traitement efficace de vos demandes",
    valTransparentTitle: "Transparent",
    valTransparentDesc: "Suivez chaque étape en temps réel",
    valListeningTitle: "À votre écoute",
    valListeningDesc: "Support disponible du lundi au vendredi",
    
    servicesTitle: "Nos Services en Ligne",
    servicesSubtitle: "Des outils simplifiés pour faciliter vos démarches administratives",
    srvFileTitle: "Déposer une réclamation",
    srvFileDesc: "Remplissez un formulaire simple et joignez les documents nécessaires.",
    srvFileBtn: "Commencer",
    srvTrackTitle: "Suivre ma réclamation",
    srvTrackDesc: "Consultez l'état d'avancement de votre réclamation en temps réel.",
    srvTrackBtn: "Suivre",
    srvRespTitle: "Réponses officielles",
    srvRespDesc: "Recevez les réponses et décisions des administrations compétentes.",
    srvRespBtn: "En savoir plus",
    srvPubTitle: "Services publics",
    srvPubDesc: "Découvrez les services et démarches disponibles en ligne.",
    srvPubBtn: "Découvrir",
    
    statsTitle: "La plateforme en chiffres",
    statsProcessed: "Réclamations traitées",
    statsProcessedVal: "1.2M+",
    statsSatisfaction: "Taux de satisfaction",
    statsSatisfactionVal: "94%",
    statsTime: "Délai de réponse moyen",
    statsTimeVal: "< 48h",
    statsPartners: "Administrations partenaires",
    statsPartnersVal: "150+",
    
    footerDesc: "Une plateforme officielle pour déposer vos réclamations et suivre leur traitement en toute transparence et confiance.",
    footerAddr: "Adresse:",
    footerAddrVal: "Avenue Mohammed V, Rabat, Royaume du Maroc",
    newsletterTitle: "Restez informé",
    newsletterDesc: "Abonnez-vous à notre newsletter pour recevoir les dernières actualités et informations.",
    newsletterPlaceholder: "Votre adresse e-mail",
    newsletterBtn: "S'abonner",
    
    colPlatform: "Plateforme",
    colServices: "Services",
    colInfo: "Informations",
    copyright: "© 2026 E-CITIZEN – Plateforme officielle de gestion des réclamations.",
    moroccoGov: "Royaume du Maroc",
    accessibility: "Accessibilité",
    
    close: "Fermer",
    step: "Étape",
    next: "Suivant",
    prev: "Précédent",
    submit: "Soumettre",
    
    compTitle: "Déposer une réclamation",
    compStep1: "Citoyen",
    compStep2: "Réclamation",
    compStep3: "Pièces jointes",
    compStep1Title: "Informations Personnelles",
    compStep2Title: "Détails de la Réclamation",
    compStep3Title: "Documents Justificatifs",
    
    labelFullName: "Nom Complet",
    labelCin: "Numéro de CIN",
    labelPhone: "Numéro de Téléphone",
    labelEmail: "Adresse E-mail",
    
    labelCompType: "Type de Réclamation",
    labelCompDesc: "Description détaillée de la situation",
    labelCompSubject: "Sujet concerné",
    optSubjectHealth: "Santé",
    optSubjectSafety: "Sécurité Publique",
    optSubjectEducation: "Éducation & Enseignement",
    optSubjectInfrastructure: "Infrastructures & Routes",
    optSubjectEnvironment: "Environnement & Propreté",
    optSubjectTransport: "Transport & Mobilité",
    optSubjectSocial: "Services Sociaux",
    optSubjectEconomy: "Économie & Emploi",
    optSubjectUrban: "Urbanisme & Logement",
    optSubjectWater: "Eau & Électricité",
    optSubjectConsumer: "Droits des Consommateurs",
    optSubjectAdmin: "Administration Publique",
    
    labelAttachments: "Pièces Justificatives",
    dragDropText: "Glissez-déposez vos fichiers ici, ou cliquez pour parcourir (PDF, PNG, JPG - Max 5Mo)",
    labelDeclaration: "Engagement de conformité",
    declarationText: "Je certifie sur l'honneur l'exactitude des informations fournies dans cette demande de réclamation.",
    
    compSuccessTitle: "Réclamation Enregistrée avec Succès !",
    compSuccessDesc: "Votre réclamation a été transmise aux autorités compétentes. Conservez précieusement votre numéro de référence pour suivre son traitement.",
    compSuccessRef: "Référence:",
    compSuccessCopy: "Copier la référence",
    compSuccessFinish: "Terminer",
    
    trackTitle: "Suivre l'avancement de votre réclamation",
    trackPlaceholder: "Entrez votre numéro de référence (ex: CIT-2026-XXXX)",
    trackSearchBtn: "Rechercher",
    trackLoading: "Recherche en cours...",
    trackNotFound: "Aucune réclamation trouvée avec cette référence. Veuillez vérifier le format.",
    
    trackStatus: "Statut actuel:",
    trackCreated: "Créée le",
    trackSubmitted: "Soumise à l'administration",
    trackUnderReview: "En cours d'examen",
    trackResolved: "Résolue & Clôturée",
    
    statusSubmitted: "Soumise",
    statusReview: "En examen",
    statusResolved: "Résolue"
  },
  ar: {
    phone: "080 100 47 47",
    email: "contact@citizen.gov.ma",
    officeHours: "الاثنين - الجمعة: 8h30 - 16h30",
    langLabel: "Français",
    
    home: "الرئيسية",
    services: "الخدمات",
    trackComplaint: "تتبع شكايتي",
    news: "آخر الأخبار",
    about: "معلومات عنا",
    contact: "اتصل بنا",
    login: "تسجيل الدخول",
    ctaButton: "تقديم شكاية",
    logoTitle: "المواطن الإلكتروني",
    logoSubtitle: "صوتكم، التزامنا",
    
    heroTag: "البوابة الرسمية للشكايات",
    heroTitle: "قدم شكايتك، ونحن نعمل من أجلك.",
    heroDesc: "خدمة عمومية بسيطة، شفافة وآمنة لتقديم شكاياتكم وتتبع معالجتها بكل ثقة وأمان.",
    heroCtaPrimary: "تقديم شكاية",
    heroCtaSecondary: "تتبع شكايتي",
    
    valSecuredTitle: "آمن",
    valSecuredDesc: "معلوماتكم الشخصية محمية بالكامل",
    valFastTitle: "سريع",
    valFastDesc: "معالجة فعالة وسريعة لطلباتكم",
    valTransparentTitle: "شفاف",
    valTransparentDesc: "تتبع كل خطوة من مراحل المعالجة",
    valListeningTitle: "في خدمتكم",
    valListeningDesc: "الدعم متوفر من الاثنين إلى الجمعة",
    
    servicesTitle: "خدماتنا الرقمية",
    servicesSubtitle: "أدوات مبسطة لتسهيل إجراءاتكم الإدارية وتواصلكم معنا",
    srvFileTitle: "تقديم شكاية",
    srvFileDesc: "قم بملء استمارة بسيطة وإرفاق المستندات والوثائق اللازمة.",
    srvFileBtn: "ابدأ الآن",
    srvTrackTitle: "تتبع شكايتي",
    srvTrackDesc: "اطلع على حالة تقدم شكايتك ومراحل معالجتها في الوقت الفعلي.",
    srvTrackBtn: "تتبع",
    srvRespTitle: "الإجابات الرسمية",
    srvRespDesc: "احصل على الإجابات والقرارات الصادرة من الإدارات المعنية.",
    srvRespBtn: "اكتشف المزيد",
    srvPubTitle: "الخدمات العمومية",
    srvPubDesc: "اكتشف جميع الخدمات الرقمية والإجراءات المتاحة على الإنترنت.",
    srvPubBtn: "اكتشف",
    
    statsTitle: "البوابة في أرقام",
    statsProcessed: "شكاية تمت معالجتها",
    statsProcessedVal: "1.2 مليون+",
    statsSatisfaction: "نسبة الرضا",
    statsSatisfactionVal: "94%",
    statsTime: "متوسط وقت الاستجابة",
    statsTimeVal: "أقل من 48 ساعة",
    statsPartners: "الإدارات الشريكة",
    statsPartnersVal: "+150",
    
    footerDesc: "بوابة رسمية لتقديم شكاياتكم وتتبع مراحل معالجتها بكل شفافية، موثوقية وثقة تامة.",
    footerAddr: "العنوان:",
    footerAddrVal: "شارع محمد الخامس، الرباط، المملكة المغربية",
    newsletterTitle: "كن على اطلاع",
    newsletterDesc: "اشترك في نشرتنا البريدية لتلقي آخر الأخبار والمعلومات الهامة.",
    newsletterPlaceholder: "بريدك الإلكتروني",
    newsletterBtn: "اشتراك",
    
    colPlatform: "البوابة",
    colServices: "الخدمات",
    colInfo: "معلومات",
    copyright: "© 2026 المواطن الإلكتروني - المنصة الرسمية لتدبير الشكايات.",
    moroccoGov: "المملكة المغربية",
    accessibility: "سهولة الوصول",
    
    close: "إغلاق",
    step: "الخطوة",
    next: "التالي",
    prev: "السابق",
    submit: "إرسال",
    
    compTitle: "تقديم شكاية جديدة",
    compStep1: "المواطن",
    compStep2: "الشكاية",
    compStep3: "المرفقات",
    compStep1Title: "المعلومات الشخصية",
    compStep2Title: "تفاصيل الشكاية",
    compStep3Title: "الوثائق والمستندات الداعمة",
    
    labelFullName: "الاسم الكامل",
    labelCin: "رقم البطاقة الوطنية للتعريف",
    labelPhone: "رقم الهاتف",
    labelEmail: "البريد الإلكتروني",
    
    labelCompType: "نوع الشكاية",
    labelCompDesc: "وصف تفصيلي للشكاية والوضعية",
    labelCompSubject: "الموضوع المعني بالشكاية",
    optSubjectHealth: "الصحة",
    optSubjectSafety: "الأمن العام",
    optSubjectEducation: "التعليم والتدريس",
    optSubjectInfrastructure: "البنية التحتية والطرق",
    optSubjectEnvironment: "البيئة والنظافة",
    optSubjectTransport: "النقل والتنقل",
    optSubjectSocial: "الخدمات الاجتماعية",
    optSubjectEconomy: "الاقتصاد والتشغيل",
    optSubjectUrban: "التعمير والإسكان",
    optSubjectWater: "الماء والكهرباء",
    optSubjectConsumer: "حقوق المستهلك",
    optSubjectAdmin: "الإدارة العامة",
    
    labelAttachments: "الوثائق الداعمة للطلب",
    dragDropText: "قم بسحب وإسقاط ملفاتك هنا، أو انقر للتصفح (PDF, PNG, JPG - الحد الأقصى 5 ميغابايت)",
    labelDeclaration: "إقرار وتعهد بصحة المعلومات",
    declarationText: "أشهد بشرفي على صحة ودقة المعلومات الواردة في طلب الشكاية هذا.",
    
    compSuccessTitle: "تم تسجيل شكايتكم بنجاح !",
    compSuccessDesc: "تم إرسال شكايتكم بنجاح إلى الجهات المختصة. يرجى الاحتفاظ برقم المرجع لتتبع شكايتكم لاحقاً.",
    compSuccessRef: "المرجع:",
    compSuccessCopy: "نسخ المرجع",
    compSuccessFinish: "إنهاء المعاملة",
    
    trackTitle: "تتبع حالة ومراحل الشكاية",
    trackPlaceholder: "أدخل رقم المرجع الخاص بك (مثال: CIT-2026-XXXX)",
    trackSearchBtn: "بحث",
    trackLoading: "جاري البحث...",
    trackNotFound: "لم يتم العثور على أي شكاية بهذا المرجع. يرجى التحقق من الرقم.",
    
    trackStatus: "الحالة الحالية للشكاية:",
    trackCreated: "تاريخ الإنشاء",
    trackSubmitted: "تم إرسال الشكاية للإدارة المختصة",
    trackUnderReview: "قيد الدراسة والتدقيق الإداري",
    trackResolved: "تمت معالجة الشكاية وإغلاقها",
    
    statusSubmitted: "مرسلة",
    statusReview: "قيد المراجعة",
    statusResolved: "معالجة"
  }
};
