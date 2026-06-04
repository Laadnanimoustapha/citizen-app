"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Language, translations } from "../../lib/translations";
import { clearClientAuthSession } from "../../lib/clientAuth";

interface Complaint {
  id: number;
  reference_number: string;
  full_name: string;
  cin: string;
  phone: string;
  email: string;
  complaint_type: string;
  subject: string;
  description: string;
  status: string;
  created_at: string;
  resolution_details?: string;
  signatory?: string;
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
  const [selectedSubject, setSelectedSubject] = useState<string>("");

  // Selected Detail Complaint
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachmentsLoading, setAttachmentsLoading] = useState<boolean>(false);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);
  const [previewFile, setPreviewFile] = useState<{url: string, bottom: number, right: number, isImage: boolean} | null>(null);

  // Pagination, Sorting, Bulk Updates
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage] = useState<number>(10);
  const [sortBy, setSortBy] = useState<string>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkUpdating, setBulkUpdating] = useState<boolean>(false);
  
  // Resolution Modal State
  const [isResolveModalOpen, setIsResolveModalOpen] = useState<boolean>(false);
  const [resolutionDetails, setResolutionDetails] = useState<string>("");
  const [signatory, setSignatory] = useState<string>("");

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
      const statsRes = await fetch("/api/admin/stats", { cache: "no-store" });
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
      if (selectedSubject) queryParams.append("subject", selectedSubject);

      const complaintsRes = await fetch(`/api/admin/complaints?${queryParams.toString()}`, { cache: "no-store" });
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
  }, [isAdmin, selectedStatus, selectedSubject]);

  // Reset pagination on filter changes
  useEffect(() => {
    setCurrentPage(1);
    setSelectedIds([]);
  }, [selectedStatus, selectedSubject, search]);

  // Client-side sorting
  const sortedComplaints = React.useMemo(() => {
    const sorted = [...complaints];
    sorted.sort((a, b) => {
      let valA: any = a[sortBy as keyof Complaint] || "";
      let valB: any = b[sortBy as keyof Complaint] || "";

      if (typeof valA === "string") {
        return sortOrder === "asc"
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      } else {
        return sortOrder === "asc"
          ? (valA > valB ? 1 : -1)
          : (valB > valA ? 1 : -1);
      }
    });
    return sorted;
  }, [complaints, sortBy, sortOrder]);

  // Client-side pagination
  const paginatedComplaints = React.useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedComplaints.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedComplaints, currentPage, itemsPerPage]);

  const totalPages = Math.ceil(sortedComplaints.length / itemsPerPage);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const handleExportCSV = () => {
    const headers = isRtl
      ? ["المرجع", "الاسم الكامل", "رقم التعريف", "نوع الطلب", "الإدارة المعنية", "تاريخ التقديم", "الحالة"]
      : ["Référence", "Nom Complet", "CIN", "Type", "Administration", "Date", "Statut"];

    const rows = sortedComplaints.map(item => [
      item.reference_number,
      item.full_name,
      item.cin,
      item.complaint_type,
      item.subject,
      item.created_at,
      item.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
      + [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `reclamations_export_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleBulkUpdateStatus = async (newStatus: string) => {
    if (selectedIds.length === 0) return;
    try {
      setBulkUpdating(true);
      await Promise.all(
        selectedIds.map(id =>
          fetch(`/api/admin/complaints/${id}/status`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
          })
        )
      );
      setSelectedIds([]);
      fetchData();
    } catch (error) {
      console.error("Bulk update failed:", error);
    } finally {
      setBulkUpdating(false);
    }
  };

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

  const handleUpdateStatus = async (newStatus: string, resolutionDetails?: string, signatory?: string) => {
    if (!selectedComplaint) return;
    try {
      setUpdatingStatus(true);
      const res = await fetch(`/api/admin/complaints/${selectedComplaint.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          status: newStatus,
          resolutionDetails,
          signatory
        })
      });

      if (res.ok) {
        // Dynamic state updating in local structures
        setSelectedComplaint({
          ...selectedComplaint,
          status: newStatus,
          resolution_details: resolutionDetails,
          signatory: signatory
        });
        fetchData();
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handlePrintComplaint = () => {
    if (!selectedComplaint) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const htmlContent = `
      <html>
        <head>
          <title>${selectedComplaint.reference_number}</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; color: #1e293b; padding: 40px; direction: ${isRtl ? "rtl" : "ltr"}; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #854d0e; padding-bottom: 20px; margin-bottom: 30px; }
            .title { color: #854d0e; margin: 0; font-size: 24px; font-weight: 800; }
            .meta { font-size: 14px; color: #64748b; margin-top: 5px; }
            .section { margin-bottom: 25px; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; }
            .section-title { font-size: 16px; font-weight: 700; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; margin-bottom: 15px; color: #854d0e; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 15px; }
            .label { font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; }
            .value { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 2px; }
            .span-2 { grid-column: span 2; }
            .desc { font-size: 13px; line-height: 1.6; white-space: pre-wrap; color: #334155; }
            .footer { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 50px; border-top: 1px solid #f1f5f9; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1 class="title">${isRtl ? "المملكة المغربية" : "Royaume du Maroc"}</h1>
              <div class="meta">${isRtl ? "البوابة الوطنية للشكايات" : "Portail National des Réclamations"}</div>
            </div>
            <div>
              <div style="font-weight: 800; color: #854d0e;">REF: ${selectedComplaint.reference_number}</div>
              <div class="meta">${formattedDate(selectedComplaint.created_at)}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">${adminT.citizenInfo}</div>
            <div class="grid">
              <div>
                <div class="label">${adminT.colName}</div>
                <div class="value">${selectedComplaint.full_name}</div>
              </div>
              <div>
                <div class="label">${adminT.colCin}</div>
                <div class="value">${selectedComplaint.cin}</div>
              </div>
              <div>
                <div class="label">${isRtl ? "الهاتف" : "Téléphone"}</div>
                <div class="value">${selectedComplaint.phone}</div>
              </div>
              <div>
                <div class="label">${isRtl ? "البريد الإلكتروني" : "E-mail"}</div>
                <div class="value">${selectedComplaint.email}</div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">${adminT.complaintInfo}</div>
            <div class="grid">
              <div>
                <div class="label">${adminT.colType}</div>
                <div class="value">${selectedComplaint.complaint_type}</div>
              </div>
              <div>
                <div class="label">${adminT.colSubject}</div>
                <div class="value">
                  ${selectedComplaint.subject === "health" ? (isRtl ? "الصحة" : "Santé") : ""}
                  ${selectedComplaint.subject === "safety" ? (isRtl ? "الأمن العام" : "Sécurité Publique") : ""}
                  ${selectedComplaint.subject === "education" ? (isRtl ? "التعليم والتدريس" : "Éducation & Enseignement") : ""}
                  ${selectedComplaint.subject === "infrastructure" ? (isRtl ? "البنية التحتية والطرق" : "Infrastructures & Routes") : ""}
                  ${selectedComplaint.subject === "environment" ? (isRtl ? "البيئة والنظافة" : "Environnement & Propreté") : ""}
                  ${selectedComplaint.subject === "transport" ? (isRtl ? "النقل والتنقل" : "Transport & Mobilité") : ""}
                  ${selectedComplaint.subject === "social" ? (isRtl ? "الخدمات الاجتماعية" : "Services Sociaux") : ""}
                  ${selectedComplaint.subject === "economy" ? (isRtl ? "الاقتصاد والتشغيل" : "Économie & Emploi") : ""}
                  ${selectedComplaint.subject === "urban" ? (isRtl ? "التعمير والإسكان" : "Urbanisme & Logement") : ""}
                  ${selectedComplaint.subject === "water" ? (isRtl ? "الماء والكهرباء" : "Eau & Électricité") : ""}
                  ${selectedComplaint.subject === "consumer" ? (isRtl ? "حقوق المستهلك" : "Droits des Consommateurs") : ""}
                  ${selectedComplaint.subject === "admin" ? (isRtl ? "الإدارة العامة" : "Administration Publique") : ""}
                </div>
              </div>
              <div class="span-2">
                <div class="label">${adminT.description}</div>
                <div class="desc">${selectedComplaint.description}</div>
              </div>
            </div>
          </div>

          <div class="footer">
            ${isRtl ? "وثيقة رسمية مستخرجة من لوحة تحكم المواطن الإلكتروني" : "Document officiel extrait du Tableau de Bord E-Citizen"}
          </div>

          <script>
            window.onload = function() {
              window.print();
              window.onafterprint = function() { window.close(); };
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const handleLogout = async () => {
    clearClientAuthSession();
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      router.push("/login");
    }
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
    filterSubject: isRtl ? "الموضوع المعني" : "Sujet",
    filterStatus: isRtl ? "الحالة" : "Statut",
    allSubjects: isRtl ? "جميع المواضيع" : "Tous les sujets",
    allStatuses: isRtl ? "جميع الحالات" : "Tous les statuts",
    colRef: isRtl ? "المرجع" : "Référence",
    colName: isRtl ? "الاسم الكامل" : "Nom Complet",
    colCin: isRtl ? "رقم التعريف" : "CIN",
    colType: isRtl ? "نوع الطلب" : "Type de Demande",
    colSubject: isRtl ? "الموضوع" : "Sujet",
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
    viewDetails: isRtl ? "تفاصيل" : "Détails",
    exportCsv: isRtl ? "تصدير CSV" : "Exporter CSV",
    prevPage: isRtl ? "السابق" : "Précédent",
    nextPage: isRtl ? "التالي" : "Suivant",
    pageOf: isRtl ? "من" : "sur",
    bulkActions: isRtl ? "إجراءات جماعية" : "Actions groupées"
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
      <section className="w-full px-6 pt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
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
      <section className="w-full px-6 pt-6">
        <div className="bg-white border border-gov-surface-border rounded-lg p-5 shadow-sm flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="w-full lg:max-w-md flex gap-2">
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

            {/* Filters and Actions */}
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              {/* Subject Filter */}
              <div className="flex items-center gap-2 bg-gov-surface-alt border border-gov-surface-border rounded-md px-3 py-1.5 focus-within:border-gov-accent-gold transition-colors">
                <label className="text-xs font-bold text-gov-text-secondary whitespace-nowrap">
                  {adminT.filterSubject}:
                </label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="text-xs font-semibold bg-transparent outline-none cursor-pointer text-gov-primary w-full"
                >
                  <option value="">{adminT.allSubjects}</option>
                  <option value="health">{isRtl ? "الصحة" : "Santé"}</option>
                  <option value="safety">{isRtl ? "الأمن العام" : "Sécurité Publique"}</option>
                  <option value="education">{isRtl ? "التعليم والتدريس" : "Éducation & Enseignement"}</option>
                  <option value="infrastructure">{isRtl ? "البنية التحتية والطرق" : "Infrastructures & Routes"}</option>
                  <option value="environment">{isRtl ? "البيئة والنظافة" : "Environnement & Propreté"}</option>
                  <option value="transport">{isRtl ? "النقل والتنقل" : "Transport & Mobilité"}</option>
                  <option value="social">{isRtl ? "الخدمات الاجتماعية" : "Services Sociaux"}</option>
                  <option value="economy">{isRtl ? "الاقتصاد والتشغيل" : "Économie & Emploi"}</option>
                  <option value="urban">{isRtl ? "التعمير والإسكان" : "Urbanisme & Logement"}</option>
                  <option value="water">{isRtl ? "الماء والكهرباء" : "Eau & Électricité"}</option>
                  <option value="consumer">{isRtl ? "حقوق المستهلك" : "Droits des Consommateurs"}</option>
                  <option value="admin">{isRtl ? "الإدارة العامة" : "Administration Publique"}</option>
                </select>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2 bg-gov-surface-alt border border-gov-surface-border rounded-md px-3 py-1.5 focus-within:border-gov-accent-gold transition-colors">
                <label className="text-xs font-bold text-gov-text-secondary whitespace-nowrap">
                  {adminT.filterStatus}:
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-xs font-semibold bg-transparent outline-none cursor-pointer text-gov-primary w-full"
                >
                  <option value="">{adminT.allStatuses}</option>
                  <option value="submitted">{t.statusSubmitted}</option>
                  <option value="review">{t.statusReview}</option>
                  <option value="resolved">{t.statusResolved}</option>
                </select>
              </div>

              {/* Divider (only visible on desktop) */}
              <div className="hidden lg:block w-px h-8 bg-gov-surface-border mx-1"></div>

              {/* CSV Exporter */}
              <button
                type="button"
                onClick={handleExportCSV}
                className="bg-white hover:bg-gov-surface-alt border border-gov-surface-border text-gov-primary text-xs font-bold px-4 py-2.5 rounded-md shadow-sm transition-colors flex items-center justify-center gap-1.5 flex-1 sm:flex-none"
              >
                <svg className="w-4 h-4 text-gov-accent-gold shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span className="whitespace-nowrap">{adminT.exportCsv}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <div className="mt-4 bg-gov-primary text-white border border-gov-accent-gold/30 rounded-lg p-4 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 animate-scale-up">
            <div className="flex items-center gap-2 text-xs font-bold">
              <span className="bg-gov-accent-gold/20 text-gov-accent-gold px-2.5 py-1 rounded">
                {selectedIds.length}
              </span>
              <span>{isRtl ? "شكايات محددة لتعديل جماعي" : "plaintes sélectionnées pour action groupée"}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleBulkUpdateStatus("submitted")}
                disabled={bulkUpdating}
                className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-3 py-2 rounded transition-colors"
              >
                {t.statusSubmitted}
              </button>
              <button
                type="button"
                onClick={() => handleBulkUpdateStatus("review")}
                disabled={bulkUpdating}
                className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-3 py-2 rounded transition-colors"
              >
                {t.statusReview}
              </button>
              <button
                type="button"
                onClick={() => handleBulkUpdateStatus("resolved")}
                disabled={bulkUpdating}
                className="bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold px-3 py-2 rounded transition-colors"
              >
                {t.statusResolved}
              </button>
              <span className="text-white/40">|</span>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-[10px] font-bold text-gov-accent-gold hover:underline"
              >
                {isRtl ? "إلغاء التحديد" : "Annuler"}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Main Complaints List Table Section */}
      <section className="w-full px-6 py-6 flex-1 flex flex-col lg:flex-row gap-6">
        {/* Table View */}
        <div className="flex-1 bg-white border border-gov-surface-border rounded-lg shadow-sm overflow-hidden flex flex-col justify-between">
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center p-12">
              <div className="w-10 h-10 border-4 border-gov-surface-border border-t-gov-primary rounded-full animate-spin"></div>
            </div>
          ) : complaints.length === 0 ? (
            <div className="flex-1 flex items-center justify-center p-12 text-center text-gov-text-secondary font-medium text-sm">
              {adminT.noData}
            </div>
          ) : (
            <div className="flex flex-col justify-between flex-1">
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-sm">
                  <thead>
                    <tr className="bg-gov-surface-alt border-b border-gov-surface-border text-gov-text-secondary text-xs font-bold">
                      {/* Checkbox column */}
                      <th className="py-3.5 px-4 text-center w-12">
                        <input
                          type="checkbox"
                          checked={paginatedComplaints.length > 0 && paginatedComplaints.every(item => selectedIds.includes(item.id))}
                          onChange={() => {
                            const isAllSelected = paginatedComplaints.length > 0 && paginatedComplaints.every(item => selectedIds.includes(item.id));
                            if (isAllSelected) {
                              setSelectedIds(prev => prev.filter(id => !paginatedComplaints.some(item => item.id === id)));
                            } else {
                              const pageIds = paginatedComplaints.map(item => item.id);
                              setSelectedIds(prev => Array.from(new Set([...prev, ...pageIds])));
                            }
                          }}
                          className="w-4 h-4 text-gov-primary border-gov-surface-border rounded focus:ring-gov-accent-gold cursor-pointer"
                        />
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("reference_number")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colRef}</span>
                          {sortBy === "reference_number" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("full_name")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colName}</span>
                          {sortBy === "full_name" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("cin")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colCin}</span>
                          {sortBy === "cin" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 font-bold">{adminT.colType}</th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("subject")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colSubject}</span>
                          {sortBy === "subject" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("created_at")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colDate}</span>
                          {sortBy === "created_at" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 font-bold">
                        <button
                          type="button"
                          onClick={() => toggleSort("status")}
                          className="flex items-center gap-1 font-bold text-xs uppercase hover:text-gov-primary transition-colors focus:outline-none"
                        >
                          <span>{adminT.colStatus}</span>
                          {sortBy === "status" ? (
                            sortOrder === "asc" ? " ▲" : " ▼"
                          ) : " ↕"}
                        </button>
                      </th>
                      <th className="py-3.5 px-4 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gov-surface-border">
                    {paginatedComplaints.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedComplaint(item)}
                        className={`hover:bg-gov-surface-hover cursor-pointer transition-colors ${
                          selectedComplaint?.id === item.id ? "bg-gov-surface-hover/70" : ""
                        }`}
                      >
                        {/* Checkbox column */}
                        <td className="py-3.5 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(item.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(prev => [...prev, item.id]);
                              } else {
                                setSelectedIds(prev => prev.filter(id => id !== item.id));
                              }
                            }}
                            className="w-4 h-4 text-gov-primary border-gov-surface-border rounded focus:ring-gov-accent-gold cursor-pointer"
                          />
                        </td>
                        <td className="py-3.5 px-4 font-sans font-bold text-xs text-gov-primary">
                          {item.reference_number}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-xs text-gov-primary">{item.full_name}</td>
                        <td className="py-3.5 px-4 font-sans text-xs">{item.cin}</td>
                        <td className="py-3.5 px-4 text-xs font-medium">{item.complaint_type}</td>
                        <td className="py-3.5 px-4 text-xs">
                          {item.subject === "health" && (isRtl ? "الصحة" : "Santé")}
                          {item.subject === "safety" && (isRtl ? "الأمن العام" : "Sécurité Publique")}
                          {item.subject === "education" && (isRtl ? "التعليم والتدريس" : "Éducation & Enseignement")}
                          {item.subject === "infrastructure" && (isRtl ? "البنية التحتية" : "Infrastructures")}
                          {item.subject === "environment" && (isRtl ? "البيئة" : "Environnement")}
                          {item.subject === "transport" && (isRtl ? "النقل" : "Transport")}
                          {item.subject === "social" && (isRtl ? "الخدمات الاجتماعية" : "Services Sociaux")}
                          {item.subject === "economy" && (isRtl ? "الاقتصاد" : "Économie")}
                          {item.subject === "urban" && (isRtl ? "التعمير" : "Urbanisme")}
                          {item.subject === "water" && (isRtl ? "الماء والكهرباء" : "Eau & Électricité")}
                          {item.subject === "consumer" && (isRtl ? "حقوق المستهلك" : "Droits Consommateurs")}
                          {item.subject === "admin" && (isRtl ? "الإدارة العامة" : "Administration Publique")}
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
                            className="text-[11px] font-bold text-gov-primary hover:text-gov-accent-gold underline animate-none"
                          >
                            {adminT.viewDetails}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="bg-gov-surface-alt border-t border-gov-surface-border px-4 py-3 flex items-center justify-between sm:px-6">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-4 py-2 border border-gov-surface-border text-xs font-bold rounded-md bg-white text-gov-primary hover:bg-gov-surface-hover disabled:opacity-50 transition-colors"
                    >
                      {adminT.prevPage}
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                      disabled={currentPage === totalPages}
                      className="ml-3 relative inline-flex items-center px-4 py-2 border border-gov-surface-border text-xs font-bold rounded-md bg-white text-gov-primary hover:bg-gov-surface-hover disabled:opacity-50 transition-colors"
                    >
                      {adminT.nextPage}
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs text-gov-text-secondary font-bold">
                        {isRtl ? (
                          <>
                            يظهر <span className="font-sans font-black text-gov-primary">{(currentPage - 1) * itemsPerPage + 1}</span> إلى{" "}
                            <span className="font-sans font-black text-gov-primary">
                              {Math.min(currentPage * itemsPerPage, sortedComplaints.length)}
                            </span>{" "}
                            من أصل <span className="font-sans font-black text-gov-primary">{sortedComplaints.length}</span> شكايات
                          </>
                        ) : (
                          <>
                            Affichage de <span className="font-sans font-black text-gov-primary">{(currentPage - 1) * itemsPerPage + 1}</span> à{" "}
                            <span className="font-sans font-black text-gov-primary">
                              {Math.min(currentPage * itemsPerPage, sortedComplaints.length)}
                            </span>{" "}
                            sur <span className="font-sans font-black text-gov-primary">{sortedComplaints.length}</span> réclamations
                          </>
                        )}
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gov-surface-border bg-white text-xs font-bold text-gov-text-secondary hover:bg-gov-surface-hover disabled:opacity-50 transition-colors"
                        >
                          <span className="sr-only">Previous</span>
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                        </button>
                        
                        {Array.from({ length: totalPages }).map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setCurrentPage(idx + 1)}
                            className={`relative inline-flex items-center px-3 py-1.5 border text-xs font-black font-sans transition-colors ${
                              currentPage === idx + 1
                                ? "z-10 bg-gov-primary border-gov-primary text-white"
                                : "bg-white border-gov-surface-border text-gov-text-secondary hover:bg-gov-surface-hover"
                            }`}
                          >
                            {idx + 1}
                          </button>
                        ))}

                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gov-surface-border bg-white text-xs font-bold text-gov-text-secondary hover:bg-gov-surface-hover disabled:opacity-50 transition-colors"
                        >
                          <span className="sr-only">Next</span>
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Complaint Detail Drawer */}
        {selectedComplaint && (
          <div className="w-full lg:w-96 bg-white border border-gov-surface-border rounded-lg shadow-sm p-6 flex flex-col gap-6 animate-scale-up">
            <div className="flex justify-between items-center border-b border-gov-surface-border pb-3">
              <h2 className="text-base font-black text-gov-primary">{adminT.drawerTitle}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrintComplaint}
                  title={isRtl ? "طباعة" : "Imprimer"}
                  className="text-gov-text-secondary hover:text-gov-accent-gold transition-colors p-1.5 rounded-md hover:bg-gov-surface-alt"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                </button>
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="text-gov-text-secondary hover:text-gov-primary transition-colors p-1.5 rounded-md hover:bg-gov-surface-alt"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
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
                    <span className="text-[9px] font-bold text-gov-text-secondary block">{adminT.colSubject}</span>
                    <span className="font-semibold text-gov-primary">
                      {selectedComplaint.subject === "health" && (isRtl ? "الصحة" : "Santé")}
                      {selectedComplaint.subject === "safety" && (isRtl ? "الأمن العام" : "Sécurité Publique")}
                      {selectedComplaint.subject === "education" && (isRtl ? "التعليم والتدريس" : "Éducation & Enseignement")}
                      {selectedComplaint.subject === "infrastructure" && (isRtl ? "البنية التحتية" : "Infrastructures")}
                      {selectedComplaint.subject === "environment" && (isRtl ? "البيئة" : "Environnement")}
                      {selectedComplaint.subject === "transport" && (isRtl ? "النقل" : "Transport")}
                      {selectedComplaint.subject === "social" && (isRtl ? "الخدمات الاجتماعية" : "Services Sociaux")}
                      {selectedComplaint.subject === "economy" && (isRtl ? "الاقتصاد" : "Économie")}
                      {selectedComplaint.subject === "urban" && (isRtl ? "التعمير" : "Urbanisme")}
                      {selectedComplaint.subject === "water" && (isRtl ? "الماء والكهرباء" : "Eau & Électricité")}
                      {selectedComplaint.subject === "consumer" && (isRtl ? "حقوق المستهلك" : "Droits Consommateurs")}
                      {selectedComplaint.subject === "admin" && (isRtl ? "الإدارة العامة" : "Administration Publique")}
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

                {selectedComplaint.status === "resolved" && (
                  <div className="mt-2.5 bg-emerald-50 border border-emerald-200 rounded-md p-3.5 text-xs text-emerald-900">
                    <span className="text-[9px] font-bold text-emerald-700 block mb-1 uppercase">
                      {isRtl ? "تفاصيل المعالجة والإغلاق" : "Détails de Résolution & Clôture"}
                    </span>
                    {selectedComplaint.resolution_details && (
                      <p className="font-medium whitespace-pre-wrap leading-relaxed mb-2">
                        {selectedComplaint.resolution_details}
                      </p>
                    )}
                    {selectedComplaint.signatory && (
                      <p className="text-[10px] font-bold text-emerald-800">
                        {isRtl ? "الموقع: " : "Signataire : "} {selectedComplaint.signatory}
                      </p>
                    )}
                  </div>
                )}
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
                    onClick={() => {
                      setResolutionDetails(selectedComplaint.resolution_details || "");
                      setSignatory(selectedComplaint.signatory || "");
                      setIsResolveModalOpen(true);
                    }}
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

      {/* Analytics Dashboard Section */}
      <section className="w-full px-6 pb-8 mt-2">
        <h2 className="text-base font-black text-gov-primary mb-4 border-b border-gov-surface-border pb-2">
          {isRtl ? "لوحة التحليلات والإحصائيات" : "Tableau de Bord Analytique"}
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subject Distribution */}
          <div className="bg-white border border-gov-surface-border rounded-lg shadow-sm p-5 flex flex-col">
             <h3 className="text-xs font-bold text-gov-text-secondary mb-4 uppercase tracking-wider">
               {isRtl ? "توزيع الشكايات حسب الموضوع" : "Répartition par Sujet (Top 3)"}
             </h3>
             <div className="flex-1 flex flex-col justify-center gap-4">
               {/* Health */}
               <div>
                 <div className="flex justify-between text-xs font-semibold text-gov-primary mb-1">
                   <span>{isRtl ? "الصحة" : "Santé"}</span>
                   <span>{stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'health').length / stats.total) * 100) : 0}%</span>
                 </div>
                 <div className="w-full bg-gov-surface-alt rounded-full h-2.5">
                   <div className="bg-gov-primary h-2.5 rounded-full" style={{ width: `${stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'health').length / stats.total) * 100) : 0}%` }}></div>
                 </div>
               </div>
               {/* Safety */}
               <div>
                 <div className="flex justify-between text-xs font-semibold text-gov-primary mb-1">
                   <span>{isRtl ? "الأمن العام" : "Sécurité Publique"}</span>
                   <span>{stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'safety').length / stats.total) * 100) : 0}%</span>
                 </div>
                 <div className="w-full bg-gov-surface-alt rounded-full h-2.5">
                   <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'safety').length / stats.total) * 100) : 0}%` }}></div>
                 </div>
               </div>
               {/* Education */}
               <div>
                 <div className="flex justify-between text-xs font-semibold text-gov-primary mb-1">
                   <span>{isRtl ? "التعليم" : "Éducation"}</span>
                   <span>{stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'education').length / stats.total) * 100) : 0}%</span>
                 </div>
                 <div className="w-full bg-gov-surface-alt rounded-full h-2.5">
                   <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: `${stats.total > 0 ? Math.round((complaints.filter(c => c.subject === 'education').length / stats.total) * 100) : 0}%` }}></div>
                 </div>
               </div>
             </div>
          </div>

          {/* Status Breakdown */}
          <div className="bg-white border border-gov-surface-border rounded-lg shadow-sm p-5 flex flex-col lg:col-span-2">
             <h3 className="text-xs font-bold text-gov-text-secondary mb-4 uppercase tracking-wider">
               {isRtl ? "نظرة عامة على حالة المعالجة" : "Aperçu de l'État de Traitement"}
             </h3>
             <div className="flex-1 flex flex-col justify-center gap-6">
                <div className="w-full h-6 flex rounded-full overflow-hidden shadow-inner bg-gov-surface-alt">
                  <div className="bg-blue-600 hover:opacity-90 transition-opacity" style={{ width: `${stats.total > 0 ? Math.round((stats.submitted / stats.total) * 100) : 0}%` }} title={t.statusSubmitted}></div>
                  <div className="bg-amber-400 hover:opacity-90 transition-opacity" style={{ width: `${stats.total > 0 ? Math.round((stats.review / stats.total) * 100) : 0}%` }} title={t.statusReview}></div>
                  <div className="bg-emerald-600 hover:opacity-90 transition-opacity" style={{ width: `${stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%` }} title={t.statusResolved}></div>
                </div>
                
                <div className="flex flex-wrap items-center justify-around gap-4 text-xs font-bold mt-2">
                   <div className="flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-blue-600 shadow-sm"></span>
                     <span className="text-gov-primary">{t.statusSubmitted} ({stats.submitted})</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm"></span>
                     <span className="text-gov-primary">{t.statusReview} ({stats.review})</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <span className="w-3 h-3 rounded-full bg-emerald-600 shadow-sm"></span>
                     <span className="text-gov-primary">{t.statusResolved} ({stats.resolved})</span>
                   </div>
                </div>

                <div className="bg-gov-surface-alt rounded-md p-4 flex items-center justify-between border border-gov-surface-border/50 mt-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gov-text-secondary font-bold uppercase">{isRtl ? "معدل الإنجاز" : "Taux de Résolution"}</span>
                    <span className="text-xl font-black text-gov-primary">{stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0}%</span>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Resolve Complaint Modal */}
      {isResolveModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-lg rounded-xl border border-gov-surface-border shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Modal Header */}
            <div className="bg-gov-primary text-white px-6 py-4 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-[10px] text-white/70 font-bold uppercase tracking-wider">
                  {isRtl ? "إغلاق ومعالجة الشكاية" : "Clôture & Résolution de la Réclamation"}
                </span>
                <span className="text-sm font-black mt-0.5">
                  Ref: {selectedComplaint.reference_number}
                </span>
              </div>
              <button
                onClick={() => setIsResolveModalOpen(false)}
                className="text-white/80 hover:text-white transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-primary">
                  {isRtl ? "اسم وصلاحية الموقّع الإداري" : "Signataire Administratif (Nom & Fonction)"}
                </label>
                <input
                  type="text"
                  value={signatory}
                  onChange={(e) => setSignatory(e.target.value)}
                  placeholder={isRtl ? "مثال: رئيس مصلحة الشكاوى بوزارة الداخلية" : "Ex: Le Chef de Division des Plaintes, Ministère de l'Intérieur"}
                  className="w-full text-xs p-2.5 rounded border border-gov-surface-border bg-gov-surface-alt font-medium focus:outline-none focus:border-gov-primary transition-colors text-gov-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-gov-primary">
                  {isRtl ? "تفاصيل قرار المعالجة وحيثياته" : "Détails & Motivations de la Décision"}
                </label>
                <textarea
                  value={resolutionDetails}
                  onChange={(e) => setResolutionDetails(e.target.value)}
                  rows={6}
                  placeholder={isRtl ? "اكتب تفاصيل القرار المتخذ لفائدة المشتكي..." : "Décrivez la décision prise pour résoudre cette réclamation..."}
                  className="w-full text-xs p-2.5 rounded border border-gov-surface-border bg-gov-surface-alt font-medium focus:outline-none focus:border-gov-primary transition-colors text-gov-primary resize-none"
                />
              </div>

              <div className="bg-amber-50 border border-amber-200 rounded p-3 text-[11px] text-amber-900 leading-relaxed">
                <strong>{isRtl ? "ملاحظة هامة:" : "Note importante :"}</strong>{" "}
                {isRtl
                  ? "تغيير الحالة إلى 'محلولة' سيؤدي تلقائيًا إلى إرسال بريد إلكتروني للمواطن يحتوي على إشعار بالحل بالإضافة إلى التقرير الرسمي بصيغة PDF موقعًا إلكترونيًا."
                  : "Le passage du statut à 'Résolue' va générer et envoyer automatiquement par courriel un rapport de clôture officiel au format PDF signé numériquement au citoyen."}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-gov-surface-alt px-6 py-4 border-t border-gov-surface-border/50 flex justify-end gap-3">
              <button
                onClick={() => setIsResolveModalOpen(false)}
                className="px-4 py-2 text-xs font-bold text-gov-text-secondary border border-gov-surface-border rounded bg-white hover:bg-gov-surface-hover transition-colors"
              >
                {isRtl ? "إلغاء" : "Annuler"}
              </button>
              <button
                onClick={async () => {
                  setIsResolveModalOpen(false);
                  await handleUpdateStatus("resolved", resolutionDetails, signatory);
                }}
                disabled={updatingStatus}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 rounded hover:bg-emerald-700 transition-colors disabled:opacity-50"
              >
                {isRtl ? "تأكيد الحل والإغلاق" : "Confirmer la Résolution"}
              </button>
            </div>
          </div>
        </div>
      )}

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
