"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, FileText, Search } from "lucide-react";
import { CITIZEN_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface-raised border-b border-border">
      {/* Institutional top bar */}
      <div className="bg-sovereign">
        <div className="container-app flex items-center justify-between h-8">
          <p className="text-xs text-white/80">
            Royaume du Maroc -- Portail National des Reclamations
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-xs text-white/80 hover:text-white transition-colors duration-[150ms]"
              aria-label="Changer la langue en Arabe"
            >
              العربية
            </button>
            <span className="text-white/40">|</span>
            <span className="text-xs text-white font-medium">Francais</span>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <nav
        className="container-app flex items-center justify-between h-16"
        aria-label="Navigation principale"
      >
        {/* Logo / Brand */}
        <Link
          href="/"
          className="flex items-center gap-3 text-ink hover:text-sovereign transition-colors duration-[150ms]"
        >
          <div className="w-10 h-10 rounded-full bg-sovereign flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-white" strokeWidth={1.5} />
          </div>
          <div className="hidden sm:block">
            <p className="text-lg font-semibold leading-tight">Reclamations</p>
            <p className="text-xs text-muted leading-tight">
              Portail Citoyen
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden md:flex items-center gap-1" role="list">
          {CITIZEN_NAV.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="btn-ghost text-sm rounded-sm px-4 py-2 min-h-0"
              >
                {item.label.fr}
              </Link>
            </li>
          ))}
        </ul>

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/suivre"
            className="flex items-center gap-2 text-sm text-muted hover:text-ink transition-colors duration-[150ms]"
          >
            <Search className="w-4 h-4" strokeWidth={1.5} />
            Suivre
          </Link>
          <Link href="/admin/dashboard" className="btn btn-sovereign text-sm py-2 px-5 min-h-0">
            Espace Admin
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden p-2 text-ink hover:text-sovereign transition-colors duration-[150ms]"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={mobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" strokeWidth={1.5} />
          ) : (
            <Menu className="w-6 h-6" strokeWidth={1.5} />
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "md:hidden border-t border-border bg-surface-raised overflow-hidden transition-all duration-[200ms] ease-in-out",
          mobileMenuOpen ? "max-h-80" : "max-h-0"
        )}
      >
        <nav className="container-app py-4" aria-label="Navigation mobile">
          <ul className="flex flex-col gap-1" role="list">
            {CITIZEN_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block px-4 py-3 text-sm text-ink hover:bg-surface-sunken rounded-sm transition-colors duration-[150ms]"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.label.fr}
                </Link>
              </li>
            ))}
            <li className="border-t border-border mt-2 pt-2">
              <Link
                href="/admin/dashboard"
                className="block px-4 py-3 text-sm font-medium text-sovereign"
                onClick={() => setMobileMenuOpen(false)}
              >
                Espace Administrateur
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
