"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, Eye, EyeOff, LockKeyhole, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import {
  rememberLoginNextFromUrl,
  storeClientAuthSession,
  takeLoginNext,
} from "@/lib/clientAuth";
import "./login.css";

type LoginMode = "citizen" | "admin";
type AuthMode = "login" | "register";
type SignupStep = "details" | "verify";

interface CitizenAuthResult {
  email: string;
  full_name?: string;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginMode, setLoginMode] = useState<LoginMode>("citizen");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [signupStep, setSignupStep] = useState<SignupStep>("details");
  const [signupFullName, setSignupFullName] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirmPassword, setSignupConfirmPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [signupMessage, setSignupMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiPasswordLoading, setAiPasswordLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showSignupConfirmPassword, setShowSignupConfirmPassword] = useState(false);
  const [isGoogleVerify, setIsGoogleVerify] = useState(false);

  const isAdminMode = loginMode === "admin";
  const isRegisterMode = authMode === "register";

  useEffect(() => {
    rememberLoginNextFromUrl();

    const params = new URLSearchParams(window.location.search);
    const googleStatus = params.get("google");
    const googleError = params.get("google_error");
    const googleVerify = params.get("google_verify");
    const googleEmail = params.get("email");

    if (googleVerify === "true") {
      setLoginMode("citizen");
      setAuthMode("register");
      setSignupStep("verify");
      setIsGoogleVerify(true);
      setSignupMessage(`Un code de verification Google a ete envoye a ${googleEmail || "votre adresse e-mail"}.`);
      window.history.replaceState({}, "", "/login");
      return;
    }

    if (!googleStatus && !googleError) {
      return;
    }

    window.history.replaceState({}, "", "/login");

    if (googleError) {
      const messages: Record<string, string> = {
        admin: "Ce compte Google n'est pas autorise pour l'espace administrateur.",
        config: "La connexion Google n'est pas encore configuree correctement.",
        denied: "La connexion Google a ete annulee.",
        profile: "Impossible de verifier le profil Google.",
        state: "La session Google a expire. Veuillez reessayer.",
        token: "Google n'a pas pu valider cette connexion.",
      };

      setError(messages[googleError] || "La connexion Google a echoue.");
      return;
    }

    if (googleStatus === "complete") {
      setGoogleLoading(true);
      setError("");

      fetch("/api/auth/google/session", { cache: "no-store" })
        .then(async (response) => {
          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error("La session Google a expire. Veuillez reessayer.");
          }

          const role = result.role === "admin" ? "admin" : "citizen";
          storeClientAuthSession({
            email: result.email,
            fullName: result.full_name,
            role,
          });
          if (role === "admin") {
            takeLoginNext("/admin");
            router.replace("/admin");
          } else {
            router.replace(takeLoginNext("/"));
          }
        })
        .catch((err) => {
          const message = err instanceof Error ? err.message : "La connexion Google a echoue.";
          setError(message);
        })
        .finally(() => setGoogleLoading(false));
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      setError("Veuillez renseigner votre adresse e-mail et votre mot de passe.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email: username, password })
      });

      if (!response.ok) {
        throw new Error("Identifiants incorrects");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error("Authentification echouee");
      }

      const role = result.role === "admin" ? "admin" : "citizen";

      if (isAdminMode && role !== "admin") {
        throw new Error("Ce compte ne dispose pas d'un acces administrateur.");
      }

      storeClientAuthSession({
        email: result.email || username,
        fullName: result.full_name,
        role,
      });
      if (role === "admin") {
        takeLoginNext("/admin");
        router.push("/admin");
      } else {
        router.push(takeLoginNext("/"));
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Identifiants incorrects";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const finishCitizenAuth = (result: CitizenAuthResult) => {
    storeClientAuthSession({
      email: result.email,
      fullName: result.full_name,
      role: "citizen",
    });
    router.push(takeLoginNext("/"));
  };

  const handleGenerateSignupPassword = async () => {
    setAiPasswordLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/password/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ length: 20, temperature: 0.4 }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.password) {
        throw new Error(result.error || "Impossible de generer un mot de passe.");
      }

      setSignupPassword(result.password);
      setSignupConfirmPassword("");
      setSignupMessage("Mot de passe REMAKA genere. Veuillez le confirmer.");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Impossible de generer un mot de passe.";
      setError(message);
    } finally {
      setAiPasswordLoading(false);
    }
  };

  const handleRequestSignupCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!signupFullName.trim() || !signupEmail.trim() || signupPassword.length < 8) {
      setError("Veuillez renseigner votre nom, e-mail et un mot de passe de 8 caracteres minimum.");
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    setError("");
    setSignupMessage("");

    try {
      const response = await fetch("/api/auth/register/request-code", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: signupFullName,
          email: signupEmail,
          password: signupPassword,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Impossible d'envoyer le code de verification.");
      }

      setSignupStep("verify");
      setSignupMessage(`Un code de verification a ete envoye a ${result.email}.`);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Impossible d'envoyer le code de verification.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySignupCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!verificationCode.trim()) {
      setError("Veuillez saisir le code de verification.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoint = isGoogleVerify ? "/api/auth/google/verify" : "/api/auth/register/verify";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code: verificationCode }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "Code de verification invalide.");
      }

      if (isGoogleVerify) {
        const role = result.role === "admin" ? "admin" : "citizen";
        storeClientAuthSession({
          email: result.email,
          fullName: result.full_name,
          role,
        });
        if (role === "admin") {
          router.push("/admin");
        } else {
          router.push(takeLoginNext("/"));
        }
      } else {
        finishCitizenAuth(result);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Code de verification invalide.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    setError("");
    setGoogleLoading(true);
    window.location.href = `/api/auth/google?mode=${isAdminMode ? "admin" : "citizen"}`;
  };

  return (
    <main className="login-page-wrapper">
      <section className="login-shell" aria-label="E-CITIZEN login">
        <aside className="login-brand-panel">
          <a href="/" className="login-back-link">
            <ArrowLeft className="login-back-icon" aria-hidden="true" />
            Retour au portail
          </a>

          <div className="login-brand-mark">
            <img src="/logo.png" alt="E-CITIZEN" />
          </div>

          <div className="login-brand-copy">
            <span className="login-kicker">Plateforme officielle</span>
            <h1>E-CITIZEN</h1>
            <p>
              Accedez a votre espace securise pour suivre vos reclamations,
              consulter vos reponses officielles et gerer les dossiers autorises.
            </p>
          </div>

          <div className="login-assurance-list">
            <div>
              <ShieldCheck aria-hidden="true" />
              <span>Acces protege</span>
            </div>
            <div>
              <LockKeyhole aria-hidden="true" />
              <span>Donnees confidentielles</span>
            </div>
            <div>
              <Building2 aria-hidden="true" />
              <span>Espace citoyen et administration</span>
            </div>
          </div>
        </aside>

        <section className="login-card" aria-labelledby="login-title">
          <div className="login-card-header">
            <span className="login-card-eyebrow">
              {isRegisterMode ? "Creation de compte" : isAdminMode ? "Espace administration" : "Espace citoyen"}
            </span>
            <h2 id="login-title">
              {isRegisterMode
                ? signupStep === "verify"
                  ? "Verifier votre e-mail"
                  : "Creer un compte citoyen"
                : isAdminMode
                  ? "Connexion administrateur"
                  : "Connexion au portail"}
            </h2>
            <p>
              {isRegisterMode
                ? signupStep === "verify"
                  ? "Saisissez le code recu par e-mail pour finaliser la creation du compte."
                  : "Votre adresse e-mail sera verifiee avant la creation du compte."
                : isAdminMode
                ? "Utilisez vos identifiants autorises pour acceder au tableau de bord."
                : "Connectez-vous pour retrouver vos services et suivre vos demandes."}
            </p>
          </div>

          {!isRegisterMode && (
            <div className="login-mode-switch" role="tablist" aria-label="Type de connexion">
              <button
                type="button"
                role="tab"
                aria-selected={!isAdminMode}
                className={!isAdminMode ? "is-active" : ""}
                onClick={() => {
                  setLoginMode("citizen");
                  setError("");
                }}
              >
                <UserRound aria-hidden="true" />
                Citoyen
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isAdminMode}
                className={isAdminMode ? "is-active" : ""}
                onClick={() => {
                  setLoginMode("admin");
                  setAuthMode("login");
                  setError("");
                }}
              >
                <Building2 aria-hidden="true" />
                Admin
              </button>
            </div>
          )}

          {!isAdminMode && (
            <div className="login-auth-switch">
              <button
                type="button"
                className={!isRegisterMode ? "is-active" : ""}
                onClick={() => {
                  setAuthMode("login");
                  setSignupStep("details");
                  setError("");
                }}
              >
                Se connecter
              </button>
              <button
                type="button"
                className={isRegisterMode ? "is-active" : ""}
                onClick={() => {
                  setLoginMode("citizen");
                  setAuthMode("register");
                  setError("");
                }}
              >
                Creer un compte
              </button>
            </div>
          )}

          {!isAdminMode && !isRegisterMode && (
            <>
              <button
                type="button"
                className="google-login-btn"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
              >
                <span aria-hidden="true" className="google-mark">G</span>
                {googleLoading ? "Redirection Google..." : "Continuer avec Google"}
              </button>

              <div className="login-separator">
                <span>ou utilisez vos identifiants</span>
              </div>
            </>
          )}

          {isRegisterMode ? (
            signupStep === "details" ? (
              <form onSubmit={handleRequestSignupCode} className="login-form">
                <div className="login-field">
                  <label htmlFor="signup-full-name">Nom complet</label>
                  <div className="login-input-wrap">
                    <UserRound aria-hidden="true" />
                    <input
                      type="text"
                      id="signup-full-name"
                      placeholder="Votre nom complet"
                      autoComplete="name"
                      required
                      value={signupFullName}
                      onChange={(e) => setSignupFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="signup-email">Adresse e-mail</label>
                  <div className="login-input-wrap">
                    <UserRound aria-hidden="true" />
                    <input
                      type="email"
                      id="signup-email"
                      placeholder="email@example.com"
                      autoComplete="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="signup-password">Mot de passe</label>
                  <div className="login-password-row">
                    <div className="login-input-wrap login-input-wrap-with-action">
                      <LockKeyhole aria-hidden="true" />
                      <input
                        type={showSignupPassword ? "text" : "password"}
                        id="signup-password"
                        placeholder="8 caracteres minimum"
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={signupPassword}
                        onChange={(e) => {
                          setSignupPassword(e.target.value);
                          setSignupMessage("");
                        }}
                      />
                      <button
                        type="button"
                        className="login-password-toggle"
                        onClick={() => setShowSignupPassword((current) => !current)}
                        aria-label={showSignupPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        title={showSignupPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                      >
                        {showSignupPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="login-ai-password-btn"
                      onClick={handleGenerateSignupPassword}
                      disabled={aiPasswordLoading || loading}
                      title="Generer avec REMAKA"
                      aria-label="Generer un mot de passe avec REMAKA"
                    >
                      <Sparkles aria-hidden="true" />
                      <span>{aiPasswordLoading ? "Generation..." : "REMAKA"}</span>
                    </button>
                  </div>
                </div>

                <div className="login-field">
                  <label htmlFor="signup-confirm-password">Confirmer le mot de passe</label>
                  <div className="login-input-wrap login-input-wrap-with-action">
                    <LockKeyhole aria-hidden="true" />
                    <input
                      type={showSignupConfirmPassword ? "text" : "password"}
                      id="signup-confirm-password"
                      placeholder="Repetez le mot de passe"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={signupConfirmPassword}
                      onChange={(e) => {
                        setSignupConfirmPassword(e.target.value);
                        setSignupMessage("");
                      }}
                    />
                    <button
                      type="button"
                      className="login-password-toggle"
                      onClick={() => setShowSignupConfirmPassword((current) => !current)}
                      aria-label={showSignupConfirmPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                      title={showSignupConfirmPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    >
                      {showSignupConfirmPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                    </button>
                  </div>
                </div>

                {signupMessage && <p className="login-notice">{signupMessage}</p>}
                {error && <p className="login-error">{error}</p>}

                <button type="submit" className="btn-submit" disabled={loading || aiPasswordLoading}>
                  {loading ? "Envoi du code..." : "Envoyer le code de verification"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifySignupCode} className="login-form">
                {signupMessage && <p className="login-notice">{signupMessage}</p>}

                <div className="login-field">
                  <label htmlFor="verification-code">Code de verification</label>
                  <div className="login-input-wrap">
                    <ShieldCheck aria-hidden="true" />
                    <input
                      type="text"
                      id="verification-code"
                      placeholder="123456"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    />
                  </div>
                </div>

                {error && <p className="login-error">{error}</p>}

                <button type="submit" className="btn-submit" disabled={loading}>
                  {loading ? "Verification..." : isGoogleVerify ? "Verifier la connexion Google" : "Verifier et creer le compte"}
                </button>
                {!isGoogleVerify && (
                  <button
                    type="button"
                    className="login-link-btn"
                    onClick={() => {
                      setSignupStep("details");
                      setVerificationCode("");
                      setError("");
                    }}
                  >
                    Modifier l'adresse e-mail
                  </button>
                )}
              </form>
            )
          ) : (
            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-field">
                <label htmlFor="username">Adresse e-mail</label>
                <div className="login-input-wrap">
                  <UserRound aria-hidden="true" />
                  <input
                    type="email"
                    id="username"
                    placeholder={isAdminMode ? "admin@citizen.gov.ma" : "voter email"}
                    autoComplete="email"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="password">Mot de passe</label>
                <div className="login-input-wrap login-input-wrap-with-action">
                  <LockKeyhole aria-hidden="true" />
                  <input
                    type={showLoginPassword ? "text" : "password"}
                    id="password"
                    placeholder="Entrez votre mot de passe"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowLoginPassword((current) => !current)}
                    aria-label={showLoginPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    title={showLoginPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                  >
                    {showLoginPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
                  </button>
                </div>
              </div>

              {error && <p className="login-error">{error}</p>}

              <button type="submit" className="btn-submit" disabled={loading || googleLoading}>
                {loading
                  ? "Verification en cours..."
                  : isAdminMode
                    ? "Acceder au tableau de bord"
                    : "Se connecter"}
              </button>
            </form>
          )}
        </section>
      </section>
    </main>
  );
}
