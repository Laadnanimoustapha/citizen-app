import Link from "next/link";
import {
  FileText,
  Search,
  BarChart3,
  Shield,
  Building2,
  TreePine,
  HeartPulse,
  GraduationCap,
  Bus,
  ArrowRight,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { MOCK_STATS } from "@/lib/mock-data";
import WorkflowDiagram from "@/components/ui/WorkflowDiagram";

export default function HomePage() {
  const totalComplaints = MOCK_STATS.total.toLocaleString("fr-FR");
  const resolvedComplaints = MOCK_STATS.resolved.toLocaleString("fr-FR");
  const resolutionRate =
    MOCK_STATS.total > 0
      ? Math.round((MOCK_STATS.resolved / MOCK_STATS.total) * 100)
      : 0;
  const statisticsSummary =
    MOCK_STATS.total > 0 ? `${resolutionRate}% traites` : "Donnees en cours";

  return (
    <>
      <Header />

      <main className="flex-1 pt-24">
        {/* Hero Section */}
        <section
          className="relative overflow-hidden bg-surface py-20 lg:py-28"
          aria-labelledby="hero-heading"
        >
          {/* Background map image -- positioned right, faded */}
          <div
            className="absolute inset-0 bg-no-repeat bg-right bg-contain opacity-70 lg:opacity-100 pointer-events-none mix-blend-multiply"
            style={{ backgroundImage: "url('/images/hero-section-background.png')" }}
            aria-hidden="true"
          />
          {/* Gradient overlay -- ensures text readability on left */}
          <div
            className="absolute inset-0 bg-gradient-to-r from-surface via-surface/90 to-transparent pointer-events-none"
            aria-hidden="true"
          />

          <div className="container-app relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              {/* Text column */}
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-sovereign tracking-[0.15em] uppercase mb-5">
                  Portail des Reclamations
                </p>
                <h1
                  id="hero-heading"
                  className="text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[3.25rem] font-bold text-ink mb-6 tracking-tight"
                >
                  Votre voix compte.
                  <br />
                  <span className="text-sovereign">Faites-vous entendre.</span>
                </h1>
                <p className="text-base text-muted leading-relaxed max-w-md mb-10">
                  Conformement a l&apos;article 156 de la Constitution, les services
                  publics recoivent les observations et les reclamations des
                  usagers et en assurent le suivi.
                </p>

                {/* Institutional Links (No Buttons) */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-12">
                  <Link
                    href="/soumettre"
                    className="group flex items-center gap-2 text-base font-medium text-sovereign hover:text-sovereign-mid transition-colors duration-[150ms]"
                    id="cta-submit"
                  >
                    <FileText className="w-5 h-5" strokeWidth={1.5} />
                    <span className="underline underline-offset-4 decoration-sovereign/30 group-hover:decoration-sovereign transition-colors duration-[150ms]">
                      Soumettre une reclamation
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-[150ms] group-hover:translate-x-1" strokeWidth={1.5} />
                  </Link>

                  <div className="hidden sm:block w-px h-6 bg-border" aria-hidden="true" />

                  <Link
                    href="/suivre"
                    className="group flex items-center gap-2 text-base font-medium text-ink hover:text-civic transition-colors duration-[150ms]"
                    id="cta-track"
                  >
                    <Search className="w-5 h-5" strokeWidth={1.5} />
                    <span className="underline underline-offset-4 decoration-border group-hover:decoration-civic transition-colors duration-[150ms]">
                      Suivre ma reclamation
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-[150ms] group-hover:translate-x-1" strokeWidth={1.5} />
                  </Link>
                </div>

                {/* Trust indicators */}
                <div className="flex items-center gap-6 text-xs font-medium text-muted uppercase tracking-[0.05em]">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-civic" strokeWidth={1.5} />
                    <span>Plateforme securisee</span>
                  </div>
                  <div className="w-px h-4 bg-border" aria-hidden="true" />
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4 text-civic" strokeWidth={1.5} />
                    <span>Suivi en temps reel</span>
                  </div>
                </div>
              </div>

              {/* Right column -- intentionally empty on desktop to let the map show through */}
              <div className="hidden lg:block" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* Statistics Bar */}
        <section
          className="bg-sovereign py-12 lg:py-16"
          aria-label="Statistiques du portail"
        >
          <div className="container-app">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              <StatItem value={totalComplaints} label="Reclamations recues" />
              <StatItem value={resolvedComplaints} label="Reclamations traitees" />
              <StatItem value={`${MOCK_STATS.averageResolutionDays}j`} label="Delai moyen de traitement" />
              <StatItem value={`${resolutionRate}%`} label="Taux de resolution" />
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section
          className="border-y border-border bg-surface py-20"
          aria-labelledby="services-heading"
        >
          <div className="container-app">
            <div className="text-center mb-12">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-sovereign">
                Parcours Citoyen
              </p>
              <h2
                id="services-heading"
                className="mb-4 text-2xl font-semibold text-ink"
              >
                Automatisation et Transparence
              </h2>
              <p className="text-sm leading-relaxed text-muted max-w-2xl mx-auto">
                Notre agent d&apos;intelligence artificielle analyse, categorise et
                assigne chaque reclamation en temps reel, garantissant un traitement
                rapide et conforme a la base legale.
              </p>
            </div>
            
            {/* The SVG-based diagram replaces the service list */}
            <div className="border border-border bg-surface-raised rounded-md shadow-sm">
              <WorkflowDiagram />
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section
          className="py-16 bg-surface-sunken"
          aria-labelledby="categories-heading"
        >
          <div className="container-app">
            <div className="text-center mb-12">
              <h2
                id="categories-heading"
                className="text-xl font-semibold text-ink mb-3"
              >
                Categories de reclamations
              </h2>
              <p className="text-sm text-muted max-w-md mx-auto">
                Les reclamations sont classees par domaine pour un traitement
                efficace et rapide.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <CategoryChip icon={<Building2 className="w-5 h-5" strokeWidth={1.5} />} label="Infrastructure" />
              <CategoryChip icon={<FileText className="w-5 h-5" strokeWidth={1.5} />} label="Administrative" />
              <CategoryChip icon={<TreePine className="w-5 h-5" strokeWidth={1.5} />} label="Environnement" />
              <CategoryChip icon={<Shield className="w-5 h-5" strokeWidth={1.5} />} label="Securite" />
              <CategoryChip icon={<GraduationCap className="w-5 h-5" strokeWidth={1.5} />} label="Education" />
              <CategoryChip icon={<HeartPulse className="w-5 h-5" strokeWidth={1.5} />} label="Sante" />
              <CategoryChip icon={<Bus className="w-5 h-5" strokeWidth={1.5} />} label="Transport" />
              <CategoryChip icon={<BarChart3 className="w-5 h-5" strokeWidth={1.5} />} label="Autre" />
            </div>
          </div>
        </section>

      </main>

      <Footer />
    </>
  );
}

/* ============================================================
   PAGE-LEVEL COMPONENTS (not exported, used only here)
   ============================================================ */

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative w-24 h-24 lg:w-32 lg:h-32 mb-4 flex items-center justify-center">
        {/* Official stamp/dial inspired circular borders */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
          <circle 
            cx="50" 
            cy="50" 
            r="48" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1.5" 
            className="text-white/20" 
          />
          <circle 
            cx="50" 
            cy="50" 
            r="40" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="1" 
            strokeDasharray="3 4"
            className="text-white/10" 
          />
        </svg>
        <span className="text-2xl lg:text-4xl font-bold text-white relative z-10 tracking-tight">{value}</span>
      </div>
      <span className="text-[10px] lg:text-xs font-medium text-white/80 uppercase tracking-widest text-center max-w-[140px] leading-relaxed">
        {label}
      </span>
    </div>
  );
}


function CategoryChip({
  icon,
  label,
}: {
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-surface-raised border border-border rounded-md">
      <span className="text-civic">{icon}</span>
      <span className="text-sm font-medium text-ink">{label}</span>
    </div>
  );
}
