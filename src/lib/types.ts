/* ============================================================
   TYPE DEFINITIONS
   Citizen Complaint Management System
   ============================================================ */

export type ComplaintStatus = "open" | "progress" | "resolved" | "rejected";

export type ComplaintCategory =
  | "infrastructure"
  | "administrative"
  | "environment"
  | "security"
  | "education"
  | "health"
  | "transport"
  | "other";

export interface Complaint {
  id: string;
  reference: string;
  title: string;
  description: string;
  category: ComplaintCategory;
  status: ComplaintStatus;
  citizenName: string;
  citizenEmail: string;
  citizenPhone?: string;
  location: string;
  region: string;
  createdAt: string;
  updatedAt: string;
  assignedTo?: string;
  adminNotes?: string;
}

export interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  rejected: number;
  averageResolutionDays: number;
  todayNew: number;
}

export interface NavItem {
  label: {
    fr: string;
    ar: string;
  };
  href: string;
  icon?: string;
}

export interface StatusConfig {
  bg: string;
  text: string;
  label: {
    fr: string;
    ar: string;
  };
}
