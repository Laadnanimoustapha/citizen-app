/* ============================================================
   CONSTANTS
   Status configurations, navigation, category mappings
   ============================================================ */

import type { ComplaintStatus, ComplaintCategory, StatusConfig, NavItem } from "./types";

/* -- Status Configuration ---------------------------------- */

export const STATUS_CONFIG: Record<ComplaintStatus, StatusConfig> = {
  open: {
    bg: "badge-open",
    text: "text-status-open",
    label: { fr: "Ouverte", ar: "مفتوحة" },
  },
  progress: {
    bg: "badge-progress",
    text: "text-status-progress",
    label: { fr: "En cours", ar: "قيد المعالجة" },
  },
  resolved: {
    bg: "badge-resolved",
    text: "text-status-resolved",
    label: { fr: "Traitee", ar: "تمت المعالجة" },
  },
  rejected: {
    bg: "badge-rejected",
    text: "text-status-rejected",
    label: { fr: "Rejetee", ar: "مرفوضة" },
  },
};

/* -- Category Configuration -------------------------------- */

export const CATEGORY_CONFIG: Record<
  ComplaintCategory,
  { label: { fr: string; ar: string }; icon: string }
> = {
  infrastructure: {
    label: { fr: "Infrastructure", ar: "البنية التحتية" },
    icon: "Building2",
  },
  administrative: {
    label: { fr: "Administrative", ar: "إدارية" },
    icon: "FileText",
  },
  environment: {
    label: { fr: "Environnement", ar: "البيئة" },
    icon: "TreePine",
  },
  security: {
    label: { fr: "Securite", ar: "الأمن" },
    icon: "Shield",
  },
  education: {
    label: { fr: "Education", ar: "التعليم" },
    icon: "GraduationCap",
  },
  health: {
    label: { fr: "Sante", ar: "الصحة" },
    icon: "HeartPulse",
  },
  transport: {
    label: { fr: "Transport", ar: "النقل" },
    icon: "Bus",
  },
  other: {
    label: { fr: "Autre", ar: "أخرى" },
    icon: "MoreHorizontal",
  },
};

/* -- Navigation Items -------------------------------------- */

export const CITIZEN_NAV: NavItem[] = [
  {
    label: { fr: "Accueil", ar: "الرئيسية" },
    href: "/",
  },
  {
    label: { fr: "Soumettre une reclamation", ar: "تقديم شكاية" },
    href: "/soumettre",
  },
  {
    label: { fr: "Suivre ma reclamation", ar: "تتبع شكاية" },
    href: "/suivre",
  },
];

export const ADMIN_NAV: NavItem[] = [
  {
    label: { fr: "Tableau de bord", ar: "لوحة القيادة" },
    href: "/admin/dashboard",
    icon: "LayoutDashboard",
  },
  {
    label: { fr: "Reclamations", ar: "الشكايات" },
    href: "/admin/reclamations",
    icon: "Inbox",
  },
];

/* -- Regions ----------------------------------------------- */

export const REGIONS: { value: string; label: { fr: string; ar: string } }[] = [
  { value: "tanger-tetouan-al-hoceima", label: { fr: "Tanger-Tetouan-Al Hoceima", ar: "طنجة-تطوان-الحسيمة" } },
  { value: "oriental", label: { fr: "Oriental", ar: "الشرق" } },
  { value: "fes-meknes", label: { fr: "Fes-Meknes", ar: "فاس-مكناس" } },
  { value: "rabat-sale-kenitra", label: { fr: "Rabat-Sale-Kenitra", ar: "الرباط-سلا-القنيطرة" } },
  { value: "beni-mellal-khenifra", label: { fr: "Beni Mellal-Khenifra", ar: "بني ملال-خنيفرة" } },
  { value: "casablanca-settat", label: { fr: "Casablanca-Settat", ar: "الدار البيضاء-سطات" } },
  { value: "marrakech-safi", label: { fr: "Marrakech-Safi", ar: "مراكش-آسفي" } },
  { value: "draa-tafilalet", label: { fr: "Draa-Tafilalet", ar: "درعة-تافيلالت" } },
  { value: "souss-massa", label: { fr: "Souss-Massa", ar: "سوس-ماسة" } },
  { value: "guelmim-oued-noun", label: { fr: "Guelmim-Oued Noun", ar: "كلميم-واد نون" } },
  { value: "laayoune-sakia-el-hamra", label: { fr: "Laayoune-Sakia El Hamra", ar: "العيون-الساقية الحمراء" } },
  { value: "dakhla-oued-ed-dahab", label: { fr: "Dakhla-Oued Ed-Dahab", ar: "الداخلة-وادي الذهب" } },
];
