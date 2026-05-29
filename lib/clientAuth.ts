type ClientRole = "admin" | "citizen";

interface ClientSessionInput {
  email: string;
  fullName?: string;
  role: ClientRole;
}

function isSafeAppPath(path: string | null): path is string {
  return !!path && path.startsWith("/") && !path.startsWith("//") && !path.includes("://");
}

export function storeClientAuthSession({ email, fullName, role }: ClientSessionInput) {
  const normalizedEmail = (email || "").trim().toLowerCase();

  sessionStorage.setItem("ecitizen_user_role", role);
  sessionStorage.setItem("ecitizen_logged_in", "true");
  sessionStorage.setItem("ecitizen_user_email", normalizedEmail);

  if (fullName) {
    sessionStorage.setItem("ecitizen_user_name", fullName);
  }
}

export function clearClientAuthSession() {
  sessionStorage.removeItem("ecitizen_logged_in");
  sessionStorage.removeItem("ecitizen_user_role");
  sessionStorage.removeItem("ecitizen_user_email");
  sessionStorage.removeItem("ecitizen_user_name");
}

export function getCitizenSessionEmail() {
  if (typeof window === "undefined") return "";

  const isLoggedIn = sessionStorage.getItem("ecitizen_logged_in") === "true";
  const role = sessionStorage.getItem("ecitizen_user_role");
  const email = (sessionStorage.getItem("ecitizen_user_email") || "").trim();

  return isLoggedIn && role === "citizen" && email ? email : "";
}

export function getComplaintLoginHref() {
  if (typeof window === "undefined") return "/login";

  const nextUrl = new URL(window.location.href);
  nextUrl.searchParams.set("complaint", "1");

  return `/login?next=${encodeURIComponent(nextUrl.pathname + nextUrl.search)}`;
}

export function consumeComplaintIntentFromUrl() {
  if (typeof window === "undefined") return false;

  const currentUrl = new URL(window.location.href);
  if (currentUrl.searchParams.get("complaint") !== "1") {
    return false;
  }

  currentUrl.searchParams.delete("complaint");
  window.history.replaceState(
    {},
    "",
    `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`
  );

  return true;
}

export function rememberLoginNextFromUrl() {
  if (typeof window === "undefined") return;

  const next = new URLSearchParams(window.location.search).get("next");
  if (isSafeAppPath(next)) {
    sessionStorage.setItem("ecitizen_login_next", next);
  }
}

export function takeLoginNext(fallback = "/") {
  if (typeof window === "undefined") return fallback;

  const nextFromUrl = new URLSearchParams(window.location.search).get("next");
  const nextFromSession = sessionStorage.getItem("ecitizen_login_next");
  const next = isSafeAppPath(nextFromUrl)
    ? nextFromUrl
    : isSafeAppPath(nextFromSession)
      ? nextFromSession
      : fallback;

  sessionStorage.removeItem("ecitizen_login_next");
  return next || fallback;
}
