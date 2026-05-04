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
  return (
    <>
      <Header />

      <main className="flex-1 pt-24">
        {/* Hero Section */}
        <section className="bg-surface py-16 lg:py-24" aria-labelledby="hero-heading">
          <div className="container-app">
            <div className="max-w-3xl">
              <p className="text-sm font-medium text-sovereign tracking-wide uppercase mb-4">
                Portail National des Reclamations
              </p>
              <h1
                id="hero-heading"
                className="text-2xl sm:text-[2.5rem] sm:leading-[3rem] font-bold text-ink mb-6"
              >
                Votre voix compte.
                <br />
                <span className="text-sovereign">Faites-vous entendre.</span>
              </h1>
              <p className="text-base text-muted leading-relaxed max-w-xl mb-8">
                Conformement a l&apos;article 156 de la Constitution, les services
                publics recoivent les observations et les reclamations des
                usagers et en assurent le suivi.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/soumettre"
                  className="btn btn-sovereign"
                  id="cta-submit"
                >
                  <FileText className="w-5 h-5" strokeWidth={1.5} />
                  Soumettre une reclamation
                </Link>
                <Link
                  href="/suivre"
                  className="btn btn-secondary"
                  id="cta-track"
                >
                  <Search className="w-5 h-5" strokeWidth={1.5} />
                  Suivre ma reclamation
                </Link>
              </div>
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
              <StatItem value={MOCK_STATS.total.toLocaleString("fr-FR")} label="Reclamations recues" />
              <StatItem value={MOCK_STATS.resolved.toLocaleString("fr-FR")} label="Reclamations traitees" />
              <StatItem value={`${MOCK_STATS.averageResolutionDays}j`} label="Delai moyen de traitement" />
              <StatItem value={`${Math.round((MOCK_STATS.resolved / MOCK_STATS.total) * 100)}%`} label="Taux de resolution" />
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-16" aria-labelledby="services-heading">
          <div className="container-app">
            <div className="text-center mb-12">
              <h2
                id="services-heading"
                className="text-xl font-semibold text-ink mb-3"
              >
                Services disponibles
              </h2>
              <p className="text-sm text-muted max-w-md mx-auto">
                Accedez aux services de gestion des reclamations en quelques
                clics.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <ServiceCard
                icon={<FileText className="w-8 h-8" strokeWidth={1.5} />}
                title="Soumettre une reclamation"
                description="Deposez votre reclamation en ligne en remplissant le formulaire prevu a cet effet."
                href="/soumettre"
                id="service-submit"
              />
              <ServiceCard
                icon={<Search className="w-8 h-8" strokeWidth={1.5} />}
                title="Suivre une reclamation"
                description="Consultez le statut de votre reclamation grace a votre numero de reference."
                href="/suivre"
                id="service-track"
              />
              <ServiceCard
                icon={<BarChart3 className="w-8 h-8" strokeWidth={1.5} />}
                title="Statistiques"
                description="Consultez les statistiques globales de traitement des reclamations."
                href="/admin/dashboard"
                id="service-stats"
              />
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

        {/* Constitutional Quote */}
        <section className="py-16" aria-label="Reference constitutionnelle">
          <div className="container-app">
            <blockquote className="max-w-3xl mx-auto text-center">
              <p className="text-base italic text-muted leading-relaxed mb-4">
                &laquo; Les services publics recoivent les observations de leurs
                usagers, leurs propositions et leurs doleances, et en assurent
                le suivi. Ils rendent compte de la gestion des fonds publics
                conformement a la legislation en vigueur et sont soumis, a cet
                egard, aux obligations de controle et d&apos;evaluation. &raquo;
              </p>
              <footer className="text-sm font-medium text-sovereign">
                Article 156 -- Constitution du Royaume du Maroc
              </footer>
            </blockquote>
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
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href: string;
  id: string;
}) {
  return (
    <Link href={href} id={id} className="card group block">
      <article className="p-6">
        <div className="w-14 h-14 rounded-md bg-sovereign-light text-sovereign flex items-center justify-center mb-4 group-hover:bg-sovereign group-hover:text-white transition-colors duration-[200ms]">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-ink mb-2">{title}</h3>
        <p className="text-sm text-muted leading-relaxed mb-4">
          {description}
        </p>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-sovereign group-hover:gap-2 transition-all duration-[200ms]">
          Acceder
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </span>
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
