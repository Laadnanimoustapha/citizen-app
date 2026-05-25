"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Language, translations } from "../../lib/translations";

interface Complaint {
  id: number;
  reference_number: string;
  full_name: string;
  cin: string;
  phone: string;
  email: string;
  complaint_type: string;
  ministry: string;
  description: string;
  status: string;
  created_at: string;
}

interface Attachment {
  file_name: string;
  file_url: string;
}

export default function AdminPage() {
  const router = useRouter();
  const [lang, setLang] = useState<Language>("ar");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    submitted: 0,
    review: 0,
    resolved: 0
  });

  // Query & Filters
  const [search, setSearch] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedMinistry, setSelectedMinistry] = useState<string>("");

  // Selected Detail Complaint
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<{url: string, bottom: number, right: number, isImage: boolean} | null>(null);

  useEffect(() => {
    // 1. Verify administrative access
    const isLoggedIn = sessionStorage.getItem("ecitizen_logged_in") === "true";
    const userRole = sessionStorage.getItem("ecitizen_user_role");

    if (!isLoggedIn || userRole !== "admin") {
      router.push("/login");
    } else {
      setIsAdmin(true);
    }

    // 2. Fetch language preference
    const savedLang = localStorage.getItem("citizen_portal_lang") as Language;
    if (savedLang) {
      setLang(savedLang);
    }
  }, [router]);

  // Synchronize dynamic lists and statistics
  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch stats
      const statsRes = await fetch("/api/admin/stats");
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.success) {
          setStats(statsData.stats);
        }
      }

      // Fetch complaints
      const queryParams = new URLSearchParams();
      if (selectedStatus) queryParams.append("status", selectedStatus);
      if (search) queryParams.append("search", search);
      if (selectedMinistry) queryParams.append("ministry", selectedMinistry);

      const complaintsRes = await fetch(`/api/admin/complaints?${queryParams.toString()}`);
      if (complaintsRes.ok) {
        const complaintsData = await complaintsRes.json();
        if (complaintsData.success) {
          setComplaints(complaintsData.data);
        }
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin, selectedStatus, selectedMinistry]);

  // Fetch attachments when a complaint is opened
  useEffect(() => {
    const fetchAttachments = async () => {
      if (!selectedComplaint) return;
      try {
        setAttachmentsLoading(true);
        const res = await fetch(`/api/admin/complaints/${selectedComplaint.id}/attachments`);
        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            setAttachments(data.attachments);
          }
        }
      } catch (error) {
        console.error("Failed to load attachments:", error);
      } finally {
        setAttachmentsLoading(false);
      }
    };

    fetchAttachments();
  }, [selectedComplaint]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedComplaint) return;
    try {
      setUpdatingStatus(true);
      const res = await fetch(`/api/admin/complaints/${selectedComplaint.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        // Dynamic state updating in local structures
        setSelectedComplaint({ ...selectedComplaint, status: newStatus });
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("ecitizen_logged_in");
    sessionStorage.removeItem("ecitizen_user_role");
    router.push("/login");
  };

  const toggleLanguage = () => {
    const nextLang = lang === "ar" ? "fr" : "ar";
    setLang(nextLang);
    document.documentElement.lang = nextLang;
    document.documentElement.dir = nextLang === "ar" ? "rtl" : "ltr";
    localStorage.setItem("citizen_portal_lang", nextLang);
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#FAF8F2]">
        <div className="text-center font-arabic">
          <p className="text-gov-primary font-bold text-lg mb-4">جاري التحقق من صلاحيات الدخول...</p>
          <div className="w-10 h-10 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  const isRtl = lang === "ar";
  const t = translations[lang];

  // Specific admin page translations
  const adminT = {
    title: isRtl ? "لوحة التحكم الإدارية" : "Tableau de Bord Administratif",
    subTitle: isRtl ? "المواطن الإلكتروني - إدارة الشكايات" : "E-Citizen - Gestion des Réclamations",
    statsTotal: isRtl ? "إجمالي الشكايات" : "Total des Réclamations",
    statsSubmitted: isRtl ? "شكايات جديدة" : "Réclamations Nouvelles",
    statsReview: isRtl ? "قيد المراجعة" : "En cours d'examen",
    statsResolved: isRtl ? "شكايات معالجة" : "Réclamations Résolues",
    searchPlaceholder: isRtl
      ? "البحث بالمرجع، الاسم الكامل، أو رقم التعريف..."
      : "Recherche par référence, nom ou CIN...",
    searchBtn: isRtl ? "بحث" : "Rechercher",
    filterMinistry: isRtl ? "الإدارة المعنية" : "Administration",
    filterStatus: isRtl ? "الحالة" : "Statut",
    allMinistries: isRtl ? "جميع الإدارات" : "Toutes les administrations",
    allStatuses: isRtl ? "جميع الحالات" : "Tous les statuts",
    colRef: isRtl ? "المرجع" : "Référence",
    colName: isRtl ? "الاسم الكامل" : "Nom Complet",
    colCin: isRtl ? "رقم التعريف" : "CIN",
    colType: isRtl ? "نوع الطلب" : "Type de Demande",
    colMinistry: isRtl ? "الإدارة" : "Administration",
    colDate: isRtl ? "تاريخ التقديم" : "Date",
    colStatus: isRtl ? "الحالة" : "Statut",
    noData: isRtl
      ? "لم يتم العثور على أي شكايات تطابق معايير البحث."
      : "Aucune réclamation ne correspond aux critères.",
    drawerTitle: isRtl ? "تفاصيل الشكاية" : "Détails de la réclamation",
    citizenInfo: isRtl ? "معلومات المواطن" : "Informations du Citoyen",
    complaintInfo: isRtl ? "تفاصيل الطلب" : "Détails de la Demande",
    description: isRtl ? "نص الشكاية" : "Description de la plainte",
    attachments: isRtl ? "المستندات المرفقة" : "Documents Justificatifs",
    pdfReceipt: isRtl ? "الإيصال الرسمي (PDF)" : "Reçu officiel (PDF)",
    viewReceipt: isRtl ? "عرض الإيصال" : "Consulter le reçu",
    changeStatus: isRtl ? "تعديل حالة الشكاية" : "Modifier l'état",
    saveStatus: isRtl ? "حفظ التغييرات" : "Enregistrer",
    loggedAs: isRtl ? "مسؤول النظام" : "Admin Système",
    logout: isRtl ? "تسجيل الخروج" : "Se déconnecter",
    viewDetails: isRtl ? "تفاصيل" : "Détails"
  };

  const formattedDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString(lang === "ar" ? "ar-MA" : "fr-FR", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div
      className="min-h-screen bg-[#FAF8F2] flex flex-col font-arabic select-none text-gov-primary"
      dir={isRtl ? "rtl" : "ltr"}
    >
      {/* Header Bar */}
      <header className="bg-gov-primary-dark text-gov-text-inverse py-4 px-6 border-b border-gov-accent-gold/20 flex justify-between items-center shadow-md">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 shrink-0 flex items-center justify-center bg-white/10 border border-white/20 rounded-full">
            <img src="/logo.png" alt="Morocco Logo" className="w-7 h-7 object-contain" />
          </div>
          <div>
            <h1 className="text-base md:text-lg font-black tracking-wide leading-none text-white">
              {adminT.title}
            </h1>
            <span className="text-[10px] text-gov-accent-gold font-bold leading-none block mt-1">
              {adminT.subTitle}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <button
            onClick={toggleLanguage}
            className="hover:text-gov-accent-gold bg-white/10 px-2.5 py-1 rounded border border-white/10 transition-colors"
          >
            {lang === "ar" ? "Français" : "العربية"}
          </button>
          <span className="hidden sm:inline text-white/40">|</span>
          <span className="hidden sm:inline bg-gov-accent-gold/20 text-gov-accent-gold px-2.5 py-1 rounded">
            {adminT.loggedAs}
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-900 hover:bg-red-800 text-white px-3 py-1 rounded border border-red-700/30 transition-colors flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>{adminT.logout}</span>
          </button>
        </div>
      </header>

      {/* Stats Summary Panel */}
      <section className="max-w-7xl mx-auto w-full px-6 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tile */}
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm hover:shadow transition-shadow">
          <span className="text-xs text-gov-text-secondary font-bold block mb-1">
            {adminT.statsTotal}
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-gov-primary leading-none font-sans">
              {stats.total}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-gov-primary"></span>
          </div>
        </div>

        {/* New Submitted Tile */}
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm hover:shadow transition-shadow">
          <span className="text-xs text-gov-text-secondary font-bold block mb-1">
            {adminT.statsSubmitted}
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-blue-900 leading-none font-sans">
              {stats.submitted}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse"></span>
          </div>
        </div>

        {/* Review Tile */}
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm hover:shadow transition-shadow">
          <span className="text-xs text-gov-text-secondary font-bold block mb-1">
            {adminT.statsReview}
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-gov-accent-gold leading-none font-sans">
              {stats.review}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-gov-accent-gold"></span>
          </div>
        </div>

        {/* Resolved Tile */}
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm hover:shadow transition-shadow">
          <span className="text-xs text-gov-text-secondary font-bold block mb-1">
            {adminT.statsResolved}
          </span>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-emerald-800 leading-none font-sans">
              {stats.resolved}
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
          </div>
        </div>
      </section>

      {/* Query Search / Filtering Panel */}
      <section className="max-w-7xl mx-auto w-full px-6 pt-6">
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm flex flex-col md:flex-row items-center gap-4 justify-between">
          <form onSubmit={handleSearchSubmit} className="w-full md:w-1/2 flex gap-2">
            <input
              type="text"
              placeholder={adminT.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 text-sm bg-gov-surface-alt border border-gov-surface-border focus:border-gov-accent-gold outline-none px-4 py-2.5 rounded-md text-gov-primary placeholder-gov-text-secondary font-medium transition-colors"
            />
            <button
              type="submit"
              className="bg-gov-primary hover:bg-gov-primary-hover text-white text-xs font-bold px-5 py-2.5 rounded-md border-b-2 border-gov-primary-dark transition-all duration-200"
            >
              {adminT.searchBtn}
            </button>
          </form>

          <div className="w-full md:w-auto flex flex-wrap gap-3 items-center">
            {/* Ministry Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-gov-text-secondary whitespace-nowrap">
                {adminT.filterMinistry}:
              </label>
              <select
                value={selectedMinistry}
                onChange={(e) => setSelectedMinistry(e.target.value)}
                className="text-xs font-semibold bg-gov-surface-alt border border-gov-surface-border px-3 py-2 rounded-md focus:border-gov-accent-gold outline-none cursor-pointer"
              >
                <option value="">{adminT.allMinistries}</option>
                <option value="interior">{isRtl ? "وزارة الداخلية" : "Ministère de l'Intérieur"}</option>
                <option value="health">
                  {isRtl ? "وزارة الصحة والحماية الاجتماعية" : "Ministère de la Santé"}
                </option>
                <option value="education">
                  {isRtl ? "وزارة التربية الوطنية" : "Ministère de l'Éducation"}
                </option>
                <option value="digital">
                  {isRtl ? "وزارة الانتقال الرقمي" : "Ministère de la Transition Numérique"}
                </option>
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-bold text-gov-text-secondary whitespace-nowrap">
                {adminT.filterStatus}:
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-xs font-semibold bg-gov-surface-alt border border-gov-surface-border px-3 py-2 rounded-md focus:border-gov-accent-gold outline-none cursor-pointer"
              >
                <option value="">{adminT.allStatuses}</option>
                <option value="submitted">{t.statusSubmitted}</option>
                <option value="review">{t.statusReview}</option>
                <option value="resolved">{t.statusResolved}</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Main Complaints List Table Section */}
      <section className="max-w-7xl mx-auto w-full px-6 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Table View */}
        <div className="flex-1 bg-white border border-gov-surface-border rounded-lg shadow-sm overflow-hidden flex flex-col">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
            </div>
          ) : complaints.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-12 text-center text-gov-text-secondary font-medium text-sm">
              {adminT.noData}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-sm">
                <thead>
                  <tr className="bg-gov-surface-alt border-b border-gov-surface-border text-gov-text-secondary text-xs font-bold">
                    <th className="py-3.5 px-4">{adminT.colRef}</th>
                    <th className="py-3.5 px-4">{adminT.colName}</th>
                    <th className="py-3.5 px-4">{adminT.colCin}</th>
                    <th className="py-3.5 px-4">{adminT.colType}</th>
                    <th className="py-3.5 px-4">{adminT.colMinistry}</th>
                    <th className="py-3.5 px-4">{adminT.colDate}</th>
                    <th className="py-3.5 px-4">{adminT.colStatus}</th>
                    <th className="py-3.5 px-4 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gov-surface-border">
                  {complaints.map((item) => (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedComplaint(item)}
                      className={`hover:bg-gov-surface-hover cursor-pointer transition-colors ${
                        selectedComplaint?.id === item.id ? "bg-gov-surface-hover/70" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 font-sans font-bold text-xs text-gov-primary">
                        {item.reference_number}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-xs text-gov-primary">{item.full_name}</td>
                      <td className="py-3.5 px-4 font-sans text-xs">{item.cin}</td>
                      <td className="py-3.5 px-4 text-xs font-medium">{item.complaint_type}</td>
                      <td className="py-3.5 px-4 text-xs">
                        {item.ministry === "interior" && (isRtl ? "الداخلية" : "Intérieur")}
                        {item.ministry === "health" && (isRtl ? "الصحة" : "Santé")}
                        {item.ministry === "education" && (isRtl ? "التربية الوطنية" : "Éducation")}
                        {item.ministry === "digital" && (isRtl ? "الانتقال الرقمي" : "Transition Num.")}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-sans text-gov-text-secondary">
                        {formattedDate(item.created_at)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            item.status === "submitted"
                              ? "bg-blue-100 text-blue-800"
                              : item.status === "review"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {item.status === "submitted" && t.statusSubmitted}
                          {item.status === "review" && t.statusReview}
                          {item.status === "resolved" && t.statusResolved}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedComplaint(item);
                          }}
                          className="text-[11px] font-bold text-gov-primary hover:text-gov-accent-gold underline"
                        >
                          {adminT.viewDetails}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Complaint Detail Drawer */}
        {selectedComplaint && (
          <div className="w-full lg:w-96 bg-white border border-gov-surface-border rounded-lg shadow-sm p-6 flex flex-col gap-6 animate-scale-up">
            <div className="flex justify-between items-center border-b border-gov-surface-border pb-3">
              <h2 className="text-base font-black text-gov-primary">{adminT.drawerTitle}</h2>
              <button
                onClick={() => setSelectedComplaint(null)}
                className="text-gov-text-secondary hover:text-gov-primary transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 flex flex-col gap-5 overflow-y-auto max-h-[500px] lg:max-h-[600px] pr-1">
              {/* Reference */}
              <div>
                <span className="text-[10px] font-bold text-gov-text-secondary block mb-1">
                  {adminT.colRef}
                </span>
                <span className="font-sans font-black text-sm text-gov-accent-gold tracking-wide">
                  {selectedComplaint.reference_number}
                </span>
              </div>

              {/* Citizen Details */}
              <div className="bg-gov-surface-alt border border-gov-surface-border/50 rounded-md p-3.5 flex flex-col gap-2">
                <h3 className="text-xs font-black text-gov-primary border-b border-gov-surface-border/60 pb-1.5 mb-1">
                  {adminT.citizenInfo}
                </h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-gov-text-secondary block">{adminT.colName}</span>
                    <span className="font-bold text-gov-primary">{selectedComplaint.full_name}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gov-text-secondary block">{adminT.colCin}</span>
                    <span className="font-sans font-bold text-gov-primary">{selectedComplaint.cin}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[9px] font-bold text-gov-text-secondary block">
                      {adminT.citizenInfo === "معلومات المواطن" ? "رقم الهاتف" : "Téléphone"}
                    </span>
                    <span className="font-sans font-semibold text-gov-primary">{selectedComplaint.phone}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[9px] font-bold text-gov-text-secondary block">
                      {adminT.citizenInfo === "معلومات المواطن" ? "البريد الإلكتروني" : "E-mail"}
                    </span>
                    <span className="font-sans font-medium text-gov-primary break-all">
                      {selectedComplaint.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Complaint Info */}
              <div className="flex flex-col gap-2.5">
                <h3 className="text-xs font-black text-gov-primary">{adminT.complaintInfo}</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-[9px] font-bold text-gov-text-secondary block">{adminT.colType}</span>
                    <span className="font-bold text-gov-primary">{selectedComplaint.complaint_type}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold text-gov-text-secondary block">{adminT.colMinistry}</span>
                    <span className="font-semibold text-gov-primary">
                      {selectedComplaint.ministry === "interior" && (isRtl ? "وزارة الداخلية" : "Intérieur")}
                      {selectedComplaint.ministry === "health" && (isRtl ? "وزارة الصحة" : "Santé")}
                      {selectedComplaint.ministry === "education" && (isRtl ? "وزارة التربية" : "Éducation")}
                      {selectedComplaint.ministry === "digital" && (isRtl ? "الانتقال الرقمي" : "Transition")}
                    </span>
                  </div>
                </div>

                <div className="mt-2 bg-gov-surface-alt border border-gov-surface-border/50 rounded-md p-3.5 text-xs text-gov-primary">
                  <span className="text-[9px] font-bold text-gov-text-secondary block mb-1">
                    {adminT.description}
                  </span>
                  <p className="font-medium whitespace-pre-wrap leading-relaxed">
                    {selectedComplaint.description}
                  </p>
                </div>
              </div>

              {/* Documents & PDF Receipts */}
              <div className="flex flex-col gap-2.5">
                <h3 className="text-xs font-black text-gov-primary">{adminT.attachments}</h3>
                {attachmentsLoading ? (
                  <div className="w-6 h-6 border-2 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
                ) : attachments.length === 0 ? (
                  <span className="text-xs text-gov-text-secondary italic">
                    {isRtl ? "لا توجد وثائق مرفقة" : "Aucun document joint"}
                  </span>
                ) : (
                  <div className="flex flex-col gap-2">
                    {attachments.map((attach, idx) => {
                      const isReceipt = attach.file_name.toLowerCase().includes("plainte_");
                      
                      const handleMouseEnter = (e: React.MouseEvent) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const isImage = attach.file_name.toLowerCase().match(/\.(jpeg|jpg|gif|png|webp)$/i) != null;
                        setPreviewFile({
                          url: attach.file_url,
                          bottom: window.innerHeight - rect.bottom,
                          right: window.innerWidth - rect.left + 15,
                          isImage
                        });
                      };

                      return (
                        <a
                          key={idx}
                          href={attach.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onMouseEnter={handleMouseEnter}
                          onMouseLeave={() => setPreviewFile(null)}
                          className={`flex items-center gap-2 text-xs font-bold p-2.5 rounded border transition-all ${
                            isReceipt
                              ? "bg-gov-accent-gold/10 border-gov-accent-gold/40 text-gov-primary hover:bg-gov-accent-gold/20"
                              : "bg-gov-surface-alt border-gov-surface-border text-gov-primary hover:bg-gov-surface-hover"
                          }`}
                        >
                          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                          <span className="truncate flex-1 font-sans text-xs">
                            {isReceipt ? adminT.pdfReceipt : attach.file_name}
                          </span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Status Update Trigger */}
              <div className="bg-gov-surface-alt border border-gov-surface-border/50 rounded-md p-4 flex flex-col gap-3 mt-2">
                <h3 className="text-xs font-black text-gov-primary">{adminT.changeStatus}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleUpdateStatus("submitted")}
                    disabled={updatingStatus}
                    className={`flex-1 text-[10px] font-bold py-2 rounded transition-colors ${
                      selectedComplaint.status === "submitted"
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-gov-surface-border text-gov-primary hover:bg-gov-surface-hover"
                    }`}
                  >
                    {t.statusSubmitted}
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("review")}
                    disabled={updatingStatus}
                    className={`flex-1 text-[10px] font-bold py-2 rounded transition-colors ${
                      selectedComplaint.status === "review"
                        ? "bg-amber-500 text-white"
                        : "bg-white border border-gov-surface-border text-gov-primary hover:bg-gov-surface-hover"
                    }`}
                  >
                    {t.statusReview}
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("resolved")}
                    disabled={updatingStatus}
                    className={`flex-1 text-[10px] font-bold py-2 rounded transition-colors ${
                      selectedComplaint.status === "resolved"
                        ? "bg-emerald-600 text-white"
                        : "bg-white border border-gov-surface-border text-gov-primary hover:bg-gov-surface-hover"
                    }`}
                  >
                    {t.statusResolved}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Hover File Preview Popup */}
      {previewFile && (
        <div 
          className="fixed z-[100] bg-white border border-gov-surface-border rounded-lg shadow-2xl overflow-hidden pointer-events-none transition-opacity animate-in fade-in duration-200"
          style={{ 
            bottom: `${previewFile.bottom}px`, 
            right: `${previewFile.right}px`,
            width: '240px',
            height: '240px'
          }}
        >
          {previewFile.isImage ? (
            <img src={previewFile.url} alt="Aperçu" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gov-surface-alt flex flex-col items-center justify-center text-gov-primary">
              <svg className="w-16 h-16 mb-3 text-red-600/80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span className="text-sm font-bold">Fichier PDF</span>
              <span className="text-[10px] text-gov-text-secondary mt-1">Cliquer pour ouvrir</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
