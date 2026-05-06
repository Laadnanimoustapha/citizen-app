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

                {/* CTA row */}
                <div className="flex flex-col sm:flex-row gap-3 mb-10">
                  <Link
                    href="/soumettre"
                    className="btn btn-sovereign text-base px-8"
                    id="cta-submit"
                  >
                    <FileText className="w-5 h-5" strokeWidth={1.5} />
                    Soumettre une reclamation
                  </Link>
                  <Link
                    href="/suivre"
                    className="btn btn-secondary text-base px-8"
                    id="cta-track"
                  >
                    <Search className="w-5 h-5" strokeWidth={1.5} />
                    Suivre ma reclamation
                  </Link>
                </div>

                {/* Trust indicators */}
                <div className="flex items-center gap-6 text-xs text-muted">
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
          className="border-y border-border bg-surface-sunken py-20"
          aria-labelledby="services-heading"
        >
          <div className="container-app">
            <div className="grid grid-cols-12 gap-6 lg:gap-8">
              <div className="col-span-12 lg:col-span-4">
                <div className="card h-full">
                  <div className="p-8">
                    <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-sovereign">
                      Parcours citoyen
                    </p>
                    <h2
                      id="services-heading"
                      className="mb-4 text-xl font-semibold text-ink"
                    >
                      Services disponibles
                    </h2>
                    <p className="mb-8 text-sm leading-relaxed text-muted">
                      Accedez aux services essentiels du portail depuis une seule
                      interface, avec un parcours simple, suivi et transparent.
                    </p>

                    <div className="space-y-5">
                      <ServiceFeature
                        icon={<FileText className="w-5 h-5" strokeWidth={1.5} />}
                        title="Depot guide"
                        description="Remplissez un formulaire clair pour transmettre votre reclamation en quelques etapes."
                        tone="sovereign"
                      />
                      <ServiceFeature
                        icon={<Search className="w-5 h-5" strokeWidth={1.5} />}
                        title="Suivi immediat"
                        description="Retrouvez l'etat de votre dossier avec votre numero de reference, sans deplacement."
                        tone="civic"
                      />
                      <ServiceFeature
                        icon={<BarChart3 className="w-5 h-5" strokeWidth={1.5} />}
                        title="Vision d'ensemble"
                        description="Consultez les principaux indicateurs pour comprendre le rythme de traitement."
                        tone="neutral"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-8">
                <div className="grid auto-rows-fr grid-cols-1 gap-4 md:grid-cols-2">
                  <ServiceCard
                    icon={<FileText className="w-8 h-8" strokeWidth={1.5} />}
                    title="Soumettre une reclamation"
                    description="Deposez votre reclamation en ligne via un formulaire structure, concu pour guider chaque etape du depot."
                    href="/soumettre"
                    id="service-submit"
                    eyebrow="Demarrer"
                    detailLabel="Disponibilite"
                    detailValue="24h/24 et 7j/7"
                    tone="sovereign"
                    featured
                    className="md:row-span-2"
                  />
                  <ServiceCard
                    icon={<Search className="w-8 h-8" strokeWidth={1.5} />}
                    title="Suivre une reclamation"
                    description="Consultez le statut de votre reclamation grace a votre numero de reference et restez informe de son avancement."
                    href="/suivre"
                    id="service-track"
                    eyebrow="Suivi"
                    detailLabel="Acces"
                    detailValue="Numero de reference requis"
                    tone="civic"
                  />
                  <ServiceCard
                    icon={<BarChart3 className="w-8 h-8" strokeWidth={1.5} />}
                    title="Statistiques"
                    description="Visualisez les chiffres cles du portail pour suivre le volume, le delai et le taux de resolution des dossiers."
                    href="/admin/dashboard"
                    id="service-stats"
                    eyebrow="Transparence"
                    detailLabel="Performance"
                    detailValue={`${resolutionRate}% des dossiers traites`}
                    tone="neutral"
                  />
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

function ServiceCard({
  icon,
  title,
  description,
  href,
  id,
  eyebrow,
  detailLabel,
  detailValue,
  tone = "sovereign",
  featured = false,
  className = "",
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  id: string;
  eyebrow: string;
  detailLabel: string;
  detailValue: string;
  tone?: "sovereign" | "civic" | "neutral";
  featured?: boolean;
  className?: string;
}) {
  const accentStyles = {
    sovereign: {
      badge: "bg-sovereign-light text-sovereign",
      iconBox: "border-sovereign-light bg-sovereign-light text-sovereign",
      detailBox: "border-sovereign-light bg-sovereign-light",
      link: "text-sovereign",
    },
    civic: {
      badge: "bg-civic-light text-civic",
      iconBox: "border-civic-light bg-civic-light text-civic",
      detailBox: "border-civic-light bg-civic-light",
      link: "text-civic",
    },
    neutral: {
      badge: "bg-surface-sunken text-ink",
      iconBox: "border-border bg-surface-sunken text-ink",
      detailBox: "border-border bg-surface-sunken",
      link: "text-sovereign",
    },
  }[tone];

  if (featured) {
    return (
      <Link
        href={href}
        id={id}
        className={`card group block h-full border-sovereign bg-sovereign text-white ${className}`}
      >
        <article className="flex h-full flex-col p-8">
          <div className="mb-6 flex items-center justify-between gap-3">
            <span className="badge bg-white/10 text-white">{eyebrow}</span>
            <span className="text-xs font-mono text-white/60">Service 01</span>
          </div>

          <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-md border border-white/15 bg-white/10 text-white">
            {icon}
          </div>

          <h3 className="mb-3 text-xl font-semibold text-white">{title}</h3>
          <p className="mb-8 text-sm leading-relaxed text-white/80">
            {description}
          </p>

          <div className="mt-auto rounded-md border border-white/15 bg-white/10 p-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-white/60">
              {detailLabel}
            </p>
            <div className="flex items-end justify-between gap-4">
              <p className="text-base font-medium text-white">{detailValue}</p>
              <span className="inline-flex items-center gap-2 text-sm font-medium text-white">
                Acceder
                <ArrowRight
                  className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </span>
            </div>
          </div>
        </article>
      </Link>
    );
  }

  return (
    <Link href={href} id={id} className={`card group block h-full ${className}`}>
      <article className="flex h-full flex-col p-6">
        <div className="mb-6 flex items-center justify-between gap-3">
          <span className={`badge ${accentStyles.badge}`}>{eyebrow}</span>
          <span className="text-xs font-mono text-muted">Service</span>
        </div>

        <div
          className={`mb-5 flex h-14 w-14 items-center justify-center rounded-md border ${accentStyles.iconBox}`}
        >
          {icon}
        </div>

        <h3 className="mb-2 text-lg font-semibold text-ink">{title}</h3>
        <p className="mb-6 text-sm leading-relaxed text-muted">{description}</p>

        <div className={`mt-auto rounded-md border p-4 ${accentStyles.detailBox}`}>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted">
            {detailLabel}
          </p>
          <div className="flex items-end justify-between gap-4">
            <p className="text-sm font-medium text-ink">{detailValue}</p>
            <span
              className={`inline-flex items-center gap-2 text-sm font-medium ${accentStyles.link}`}
            >
              Acceder
              <ArrowRight
                className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

function ServiceFeature({
  icon,
  title,
  description,
  tone = "sovereign",
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  tone?: "sovereign" | "civic" | "neutral";
}) {
  const toneStyles = {
    sovereign: "border-sovereign-light bg-sovereign-light text-sovereign",
    civic: "border-civic-light bg-civic-light text-civic",
    neutral: "border-border bg-surface-sunken text-ink",
  }[tone];

  return (
    <div className="flex items-start gap-4">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border ${toneStyles}`}
      >
        {icon}
      </div>
      <div>
        <h3 className="mb-1 text-sm font-medium text-ink">{title}</h3>
        <p className="text-sm leading-relaxed text-muted">{description}</p>
      </div>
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
