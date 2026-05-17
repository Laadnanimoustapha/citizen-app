import Link from "next/link";
import Image from "next/image";
import { Phone, Mail } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white/80 mt-auto">
      {/* Main footer content */}
      <div className="container-app py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand column */}
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-white p-1 rounded-sm shadow-sm inline-flex">
                <Image src="/images/main-logo.png" alt="Logo" width={32} height={32} className="object-contain" />
              </div>
              <h3 className="text-base font-semibold text-white">
                Portail des Reclamations
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-white/60">
              Systeme national de gestion des reclamations des citoyens.
              Conformement a l&apos;article 156 de la Constitution du Royaume du
              Maroc.
            </p>
          </section>

          {/* Services column */}
          <nav aria-label="Services">
            <h3 className="text-base font-semibold text-white mb-4">
              Services
            </h3>
            <ul className="flex flex-col gap-2" role="list">
              <li>
                <Link
                  href="/soumettre"
                  className="text-sm text-white/60 hover:text-white transition-colors duration-[150ms]"
                >
                  Soumettre une reclamation
                </Link>
              </li>
              <li>
                <Link
                  href="/suivre"
                  className="text-sm text-white/60 hover:text-white transition-colors duration-[150ms]"
                >
                  Suivre une reclamation
                </Link>
              </li>
            </ul>
          </nav>

          {/* Legal column */}
          <nav aria-label="Informations legales">
            <h3 className="text-base font-semibold text-white mb-4">
              Informations
            </h3>
            <ul className="flex flex-col gap-2" role="list">
              <li>
                <span className="text-sm text-white/60">
                  Conditions d&apos;utilisation
                </span>
              </li>
              <li>
                <span className="text-sm text-white/60">
                  Mentions legales
                </span>
              </li>
              <li>
                <span className="text-sm text-white/60">
                  Politique de confidentialite
                </span>
              </li>
            </ul>
          </nav>

          {/* Contact column */}
          <section>
            <h3 className="text-base font-semibold text-white mb-4">
              Contact
            </h3>
            <ul className="flex flex-col gap-3" role="list">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-white/40 shrink-0" strokeWidth={1.5} />
                <span className="text-sm font-mono text-white/60">
                  
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-white/40 shrink-0" strokeWidth={1.5} />
                <span className="text-sm text-white/60">
                  
                </span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-app py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/40">
            &copy; {currentYear} Royaume du Maroc. Tous droits reserves.
          </p>
          <p className="text-xs text-white/40">
            Projet de Fin d&apos;Etudes -- Universite Ibn Zohr
          </p>
        </div>
      </div>
    </footer>
  );
}
