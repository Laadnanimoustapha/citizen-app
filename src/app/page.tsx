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
          className="bg-sovereign py-8"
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
            <div className="grid grid-cols-12 gap-8 lg:gap-12">
              <aside className="col-span-12 lg:col-span-4 lg:border-e lg:border-border lg:pe-8 xl:pe-12">
                <div className="max-w-md">
                  <p className="mb-4 text-xs font-semibold uppercase tracking-[0.15em] text-sovereign">
                    Parcours citoyen
                  </p>
                  <h2
                    id="services-heading"
                    className="mb-4 text-xl font-semibold text-ink"
                  >
                    Services disponibles
                  </h2>
                  <p className="text-sm leading-relaxed text-muted">
                    Accedez aux principaux services du portail depuis une
                    interface claire, structuree pour le depot, le suivi et la
                    consultation des indicateurs.
                  </p>

                  <div className="mt-8 border-t border-border pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                      Cadre institutionnel
                    </p>
                    <blockquote className="mt-4 border-s-2 border-sovereign ps-4 text-sm leading-relaxed text-muted">
                      Les services publics recoivent les observations et les
                      reclamations des usagers et en assurent le suivi.
                    </blockquote>
                  </div>

                  <dl className="mt-8 border-y border-border">
                    <div className="flex items-center justify-between gap-4 py-4">
                      <dt className="text-sm text-muted">Services actifs</dt>
                      <dd className="text-xl font-semibold text-ink">03</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-border py-4">
                      <dt className="text-sm text-muted">Reclamations recues</dt>
                      <dd className="text-xl font-semibold text-ink">{totalComplaints}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 border-t border-border py-4">
                      <dt className="text-sm text-muted">Reclamations traitees</dt>
                      <dd className="text-xl font-semibold text-ink">{resolvedComplaints}</dd>
                    </div>
                  </dl>
                </div>
              </aside>

              <div className="col-span-12 lg:col-span-8">
                <div className="border border-border bg-surface-raised">
                  <div className="hidden border-b border-border bg-surface-sunken px-6 py-4 lg:grid lg:grid-cols-12 lg:gap-4">
                    <p className="col-span-1 text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                      N
                    </p>
                    <p className="col-span-4 text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                      Service
                    </p>
                    <p className="col-span-4 text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                      Description
                    </p>
                    <p className="col-span-2 text-xs font-semibold uppercase tracking-[0.15em] text-muted">
                      Condition
                    </p>
                    <p className="col-span-1 text-xs font-semibold uppercase tracking-[0.15em] text-muted lg:text-end">
                      Acces
                    </p>
                  </div>

                  <div role="list">
                    <ServiceRow
                      icon={<FileText className="w-8 h-8" strokeWidth={1.5} />}
                      number="01"
                      title="Soumettre une reclamation"
                      description="Deposez votre reclamation en ligne a partir d'un formulaire structure qui accompagne chaque etape du depot."
                      href="/soumettre"
                      id="service-submit"
                      label="Demarrer"
                      metaLabel="Disponibilite"
                      metaValue="24h/24 et 7j/7"
                      tone="sovereign"
                    />
                    <ServiceRow
                      icon={<Search className="w-8 h-8" strokeWidth={1.5} />}
                      number="02"
                      title="Suivre une reclamation"
                      description="Consultez l'etat d'avancement de votre dossier a l'aide de votre numero de reference."
                      href="/suivre"
                      id="service-track"
                      label="Suivi"
                      metaLabel="Condition"
                      metaValue="Numero de reference"
                      tone="civic"
                    />
                    <ServiceRow
                      icon={<BarChart3 className="w-8 h-8" strokeWidth={1.5} />}
                      number="03"
                      title="Statistiques"
                      description="Visualisez les indicateurs du portail pour suivre le volume des dossiers, les delais et la resolution."
                      href="/admin/dashboard"
                      id="service-stats"
                      label="Transparence"
                      metaLabel="Lecture rapide"
                      metaValue={statisticsSummary}
                      tone="neutral"
                    />
                  </div>
                </div>
              </div>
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
    <div className="text-center">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-xs text-white/70 mt-1">{label}</p>
    </div>
  );
}

function ServiceRow({
  icon,
  number,
  title,
  description,
  href,
  id,
  label,
  metaLabel,
  metaValue,
  tone = "sovereign",
}: {
  icon: React.ReactNode;
  number: string;
  title: string;
  description: string;
  href: string;
  id: string;
  label: string;
  metaLabel: string;
  metaValue: string;
  tone?: "sovereign" | "civic" | "neutral";
}) {
  const toneStyles = {
    sovereign: {
      accent: "text-sovereign",
      titleHover: "group-hover:text-sovereign",
      action: "text-sovereign",
    },
    civic: {
      accent: "text-civic",
      titleHover: "group-hover:text-civic",
      action: "text-civic",
    },
    neutral: {
      accent: "text-ink",
      titleHover: "group-hover:text-ink",
      action: "text-ink",
    },
  }[tone];

  return (
    <Link
      href={href}
      id={id}
      className="group block border-b border-border bg-surface-raised transition-colors duration-[150ms] hover:bg-surface-sunken"
    >
      <article className="grid grid-cols-12 gap-x-4 gap-y-4 px-4 py-6 sm:px-6 lg:items-center">
        <div className="col-span-12 flex items-center gap-3 sm:col-span-2 lg:col-span-1 lg:block">
          <p className="text-sm font-mono font-medium text-muted">
            {number}
          </p>
          <div className="h-px flex-1 bg-border lg:hidden" aria-hidden="true" />
        </div>

        <div className="col-span-12 sm:col-span-10 lg:col-span-4">
          <div className="flex items-start gap-3">
            <span className={`mt-0.5 shrink-0 ${toneStyles.accent}`}>{icon}</span>
            <div className="min-w-0">
              <h3
                className={`text-lg font-medium text-ink transition-colors duration-[150ms] ${toneStyles.titleHover}`}
              >
                {title}
              </h3>
              <p
                className={`mt-2 text-xs font-semibold uppercase tracking-[0.15em] ${toneStyles.accent}`}
              >
                {label}
              </p>
            </div>
          </div>
        </div>

        <div className="col-span-12 lg:col-span-4">
          <p className="text-sm leading-relaxed text-muted">{description}</p>
        </div>

        <div className="col-span-12 sm:col-span-8 lg:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-muted">
            {metaLabel}
          </p>
          <p className="mt-2 text-sm font-medium text-ink">{metaValue}</p>
        </div>

        <div className="col-span-12 sm:col-span-4 lg:col-span-1">
          <div className="flex min-h-12 items-center lg:justify-end">
            <span
              className={`inline-flex items-center gap-2 text-sm font-medium ${toneStyles.action}`}
            >
              Acceder
              <ArrowRight
                className="w-4 h-4 transition-transform duration-[150ms] group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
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
