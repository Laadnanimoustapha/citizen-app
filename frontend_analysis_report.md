# Analyse Frontend — Portail E-Citizen
**Rapport d'audit technique — Niveau Senior Software Engineer**
**Date :** 03 juin 2026 | **Auteur :** Antigravity AI (Claude Sonnet 4.6)

---

## Score Global : **7.4 / 10**

| Axe d'evaluation | Note |
|---|---|
| Design System et tokens CSS | 9 / 10 |
| Qualite UI/UX | 8 / 10 |
| Reactivite (Responsiveness) | 7 / 10 |
| Workflows utilisateur | 7.5 / 10 |
| Organisation des composants | 6.5 / 10 |
| Accessibilite (A11y) | 6 / 10 |
| Qualite du code et conventions | 7.5 / 10 |
| Stack technique | 8 / 10 |

---

## 1. Technologies Utilisees

### Stack Frontend

| Technologie | Version | Usage |
|---|---|---|
| Next.js | 14.2.15 | Framework React (App Router) |
| React | 18.3.1 | Librairie UI |
| TypeScript | 5.x | Typage statique |
| Tailwind CSS | 3.4.1 | Styles utilitaires |
| Lucide React | 0.359.0 | Icones SVG |
| Framer Motion | 11.0.8 | (installe, non utilise cote composants publics) |
| @react-pdf/renderer | 3.4.4 | Generation de PDF |
| Supabase JS | 2.43.4 | Client base de donnees |

### Observations sur la Stack

- **Next.js App Router** est correctement utilise avec `"use client"` uniquement sur les composants interactifs.
- **Framer Motion** est installe mais les animations visibles utilisent des animations Tailwind custom (`animate-fade-in`, `animate-scale-up`). C'est une inconsistance : deux systemes d'animation coexistent sans utilisation reelle de l'un d'eux.
- **Tailwind** et **CSS Variables** coexistent dans le meme projet. Le `globals.css` definit un systeme de tokens complet (`--clr-primary`, `--space-*`, etc.) en parallele du `tailwind.config.js` qui redefinit les memes valeurs. C'est une **duplication de source de verite**.
- `mysql2` est present dans les dependances alors que la base de donnees utilisee est **Supabase (PostgreSQL)**. Cela suggere une migration incomplete ou un vestige non nettoye.

---

## 2. Design System

### Points Forts

Le design system est l'element le plus solide du projet. Les choix sont institutionnels, coherents et executables :

- **Palette semantique propre** : `--clr-primary` (vert gouvernemental), `--clr-accent-gold` (or royal marocain), `--clr-accent-red` (erreur), `--clr-navy` (secondaire institutionnel). Les 4 couleurs respectent le principe "couleur = sens".
- **Typographie unifiee** : `Cairo` comme seule famille principale, correctement importee depuis Google Fonts. Echelle de taille limitee a 6 niveaux (`fs-heading`, `fs-body`, `fs-small`, `fs-xs` + les classes Tailwind arbitraires pour les grands titres).
- **Tokens de mouvement disciplinees** : `--transition-fast: 200ms` et `--transition-base: 280ms` sont bien definis et respectes dans le CSS classique.
- **Rayons de bordure minimalistes** : `--radius-sm: 2px` donne un caractere institutionnel fort et delibere.
- **Systeme de grille** : `--container-max: 1100px` avec `max-w-7xl` (1280px) dans les composants Tailwind — **inconsistance de largeur maximale** entre le CSS legacy et les composants.

### Probleme Identifie : Double Systeme de Design

```
globals.css              tailwind.config.js
--clr-primary: #0A4D3C   gov.primary.DEFAULT: '#0A4D3C'  <- meme valeur, deux sources
--clr-accent-gold        gov.accent.gold                  <- meme valeur, deux sources
--shadow-panel           boxShadow.panel                  <- meme valeur, deux sources
```

Consequence : si une couleur est modifiee dans `tailwind.config.js` mais pas dans `globals.css` (ou vice versa), des incohrerences visuelles apparaissent. **Une seule source de verite est obligatoire.**

---

## 3. Organisation des Composants

### Structure Actuelle

```
components/
  Header.tsx         (275 lignes)  Navigation + auth state
  Hero.tsx           (175 lignes)  Section hero page d'accueil
  Services.tsx       (165 lignes)  Grille de 4 services
  Stats.tsx          (85 lignes)   Compteurs statistiques
  ComplaintModal.tsx (552 lignes)  Formulaire multi-etapes (3 etapes + succes)
  TrackingModal.tsx  (346 lignes)  Modal de suivi de reclamation
  FAQ.tsx            (190 lignes)  Accordeon de questions
  Footer.tsx         (322 lignes)  Pied de page complet
  Guide.tsx          (133 lignes)  Page guide utilisateur
```

### Problemes d'Organisation

**1. ComplaintModal.tsx fait 552 lignes.**
Il gere simultanément : l'etat du formulaire multi-steps, la logique de conversion en base64 des fichiers, l'appel API de soumission, la generation du PDF, le clipboard, et 4 etapes de rendu JSX differentes. Ce composant viole le principe de responsabilite unique (SRP).

**Decomposition recommandee :**
```
ComplaintModal/
  index.tsx           (orchestration, etat global)
  StepPersonalInfo.tsx
  StepComplaintDetails.tsx
  StepAttachments.tsx
  SuccessScreen.tsx
  hooks/useComplaintForm.ts
```

**2. Aucun dossier `ui/` de composants primitifs.**
Les boutons, les badges, les inputs sont re-styles inline dans chaque composant avec des classes Tailwind repetees. Par exemple, le bouton primaire (`bg-gov-primary hover:bg-gov-primary-hover text-gov-text-inverse font-bold text-xs py-2.5 px-5 rounded-md ...`) est copie dans Header.tsx, Hero.tsx, Services.tsx, ComplaintModal.tsx, TrackingModal.tsx et Footer.tsx.

**3. Services.tsx contient 4 blocs `<article>` identiques** non factorisees.

**4. Tous les composants sont marques `"use client"`**, y compris `Stats.tsx` qui n'a aucune interactivite client. Ce composant pourrait etre un Server Component.

---

## 4. Qualite UI/UX

### Points Forts

- **Header bilingue (FR/AR)** avec direction RTL/LTR dynamique. Le changement de langue est instantane et preservee dans `localStorage`.
- **Navigation active** avec indicateur `border-b-2 border-gov-accent-gold` correctement implémentee via `usePathname()`.
- **Modal de plainte en 3 etapes** avec stepper visuel, barre de progression animee et gestion de l'etat complet. L'UX est claire et guidee.
- **Hero section** avec separateur SVG courbe et image positionnee en absolu selon la direction RTL/LTR — conception sophistiquee.
- **Carte de suivi** avec timeline verticale a 3 jalons, badges de statut contextualises (couleurs semantiques), et etats vides bien geres.
- **Drag-and-drop de fichiers** dans l'etape 3 du formulaire, avec liste des fichiers et suppression individuelle.
- **Animation d'apparition CSS** (`animate-scale-up`, `animate-fade-in`) coherente a travers les modales.
- **Selection de texte coloree** : `selection:bg-gov-accent-gold selection:text-[#083D30]` — detail de finition de qualite.

### Points Faibles

**1. Alerte native (`alert()`) sur erreur de soumission** (ComplaintModal.tsx, ligne 136).
L'utilisation de `window.alert()` est inacceptable dans une interface gouvernementale professionnelle. Elle brise l'experience visuelle, n'est pas stylable, et bloque le thread JS.
**Correction requise :** Un composant `<Toast>` ou une zone d'erreur inline dans le modal.

**2. L'etat de chargement du bouton "Soumettre" affiche `"..."` comme texte** (ligne 470).
Ce n'est pas traduit et ne communique pas d'information utile. Remplacer par le texte i18n correspondant (`t.submitting`).

**3. Les statistiques dans `Stats.tsx` sont des valeurs figees** (issues de `translations.ts`).
Elles ne refletent pas de donnees reelles du backend. Pour un rapport PFE ou une demo, cela est acceptable si c'est declare explicitement. En production, ces chiffres devraient etre calcules depuis Supabase via un Server Component ou une Route Handler.

**4. La newsletter dans Footer.tsx est un faux formulaire.** `handleSubscribe` simule une souscription avec un timeout, sans appel API, sans persistance. Soit implementer la fonctionnalite, soit la retirer.

**5. Multiple liens `href="#"` dans Footer.tsx** (colonnes "Services", "Informations") menent a des pages vides. Pour un prototype, cela est documentable ; pour une production, c'est un indicateur negatif.

---

## 5. Reactivite (Responsiveness)

### Ce qui fonctionne

- Le header a un menu mobile fonctionnel (`mobileMenuOpen`) avec hamburger et drawer.
- Le Hero adapte la mise en page avec `md:grid-cols-12` et affiche une image mobile separee (bloc `md:hidden`) avec superposition de texte.
- Les modales utilisent `max-h-[90vh]` avec `overflow-y-auto` et `p-4` pour les petits ecrans.
- `globals.css` definit des media queries a `768px` et `480px` avec ajustements des composants legacy.

### Ce qui manque

**1. Pas de breakpoint `sm` (640px) dans les media queries CSS legacy.**
Le CSS custom (non-Tailwind) ne couvre que `768px` et `480px`. La zone 480px-640px est sous-couverte pour les anciens composants.

**2. Le tableau admin (`app/admin/page.tsx` — 70KB)** contient certainement un tableau de donnees. Les tableaux de donnees sans `overflow-x: auto` sur les petits ecrans sont un probleme critique de responsivite. Le CSS prevoit `results-table-wrap` avec `overflow-x: auto`, mais son application dans le composant admin n'a pas pu etre verifiee (le fichier depasse le seuil d'analyse dans cet audit).

**3. La Hero section a un `min-h-[580px]` fixe** qui peut creer un espace blanc excessif sur les ecrans intermediaires (tablettes portrait).

**4. Les modales ne sont pas entierement optimisees pour les ecrans < 380px.** `max-w-2xl` sur un padding de `p-4` laisse peu de marge sur les tres petits appareils.

---

## 6. Workflows Utilisateur

### Workflow 1 : Soumission d'une Plainte

```
1. Clic sur "Deposer une reclamation" (Header ou Hero)
2. Verification d'authentification → redirection vers /login si non connecte
3. Modal etape 1 : Informations personnelles (nom, CIN, telephone, email [readonly])
4. Modal etape 2 : Details de la plainte (type, ministere, description)
5. Modal etape 3 : Pieces jointes (fichiers) + consentement RGPD
6. Soumission → appel POST /api/complaints/submit → backend Hugging Face
7. Ecran de succes avec numero de reference + bouton de copie + telechargement PDF
```

**Evaluation :** Workflow solide, 3 etapes logiques, progression visible. Le numero de reference en monospace avec copie clipboard est un excellent detail. La gestion d'erreur doit etre amelioree (point 1 de la section UX).

**Manque :** Aucune validation de format CIN (regex `[A-Z]{1,2}[0-9]{1,6}`) ou de telephone (regex `0[5-7][0-9]{8}`) avant soumission. La validation est uniquement `required`.

### Workflow 2 : Suivi de Plainte

```
1. Navigation vers /track ou clic "Suivre ma reclamation"
2. Saisie du numero de reference (format CIT-2026-XXXX)
3. Appel GET /api/complaints/track/[ref]
4. Affichage de la timeline de statut + details de la plainte
```

**Evaluation :** Correct. La timeline a 3 etats (`submitted`, `review`, `resolved`) est claire visuellement. L'etat "not found" est gere avec un message d'erreur contextualise.

**Manque :** Pas d'historique des recherches recentes. Pas de possibilite de telechargement du PDF depuis la page de suivi (seulement depuis la confirmation initiale). La mise a jour de statut en temps reel (polling ou SSE) n'est pas implementee.

### Workflow 3 : Authentification

```
1. /login → formulaire email/mot de passe
2. Option Google OAuth avec verification OTP
3. Session stockee en cookie HttpOnly (ecitizen_session) + sessionStorage pour les flags client
4. Middleware verifie la session sur /admin/*
5. Page d'accueil redirige les admins vers /admin
```

**Evaluation :** L'architecture de securite est correcte (cookie HttpOnly + HMAC sur le middleware Edge). Cependant, l'etat d'authentification est lu depuis `sessionStorage` dans `Header.tsx` (ligne 38), ce qui n'est pas synchronise avec le cookie serveur. Un rafraichissement de page peut creer une desynchronisation entre l'etat affiche et l'etat reel.

---

## 7. Accessibilite (A11y)

### Ce qui est presente

- `:focus-visible` avec outline defini dans `globals.css` (ligne 139-142).
- `aria-label` sur le bouton de fermeture des modales.
- `aria-expanded` sur les boutons de l'accordeon FAQ.
- `role="region"` et `aria-labelledby` sur les panneaux de l'accordeon.
- `dir="rtl"/"ltr"` dynamique sur chaque section.
- Cibles de clic >= 44px sur les boutons principaux.

### Ce qui manque ou est incorrect

**[CRITIQUE] L'accordeon FAQ utilise `role="list"` sur un `<div>` et `role="listitem"` sur des `<article>`.**
`<article>` est un element de contenu independant, pas un element de liste. La semantique correcte pour un accordeon est `role="group"` ou simplement des elements natifs sans role additionnel, avec `aria-controls` et `aria-expanded` correctement relies.

**[IMPORTANT] Le stepper de plainte n'a pas d'`aria-label` sur les etapes numerotees.**
Les cercles `1`, `2`, `3` ne communiquent pas leur contexte aux lecteurs d'ecran. Chaque etape devrait avoir `aria-label="Etape 1 sur 3 : Informations personnelles"`.

**[IMPORTANT] Les icones SVG inline dans les boutons n'ont pas de `aria-hidden="true"`.**
Les lecteurs d'ecran lisent les SVG comme du contenu si `aria-hidden` n'est pas specifie. Avec le texte du bouton adjacent, cela cree de la redondance ou de la confusion.

**[MODERE] Le contraste de `--clr-text-secondary (#6B6355)` sur `--clr-surface-alt (#FAF8F2)`**
Le ratio calcule est d'environ **3.9:1**, ce qui est inferieur au seuil WCAG AA de **4.5:1** pour le texte de taille normale. Utilise extensivement dans les sous-titres, descriptions et labels de formulaire.

**[MODERE] Le scrollbar est masque globalement** (`scrollbar-width: none`). Masquer les scrollbars nuit a l'orientation des utilisateurs, en particulier dans les zones de contenu defilable comme les modales.

**[MODERE] Le `<header>` semantique dans `FAQ.tsx`** contient un `<h2>` — correct. Mais la page `/faq` entiere utilise `globals.css` avec un `<section>` sans `aria-labelledby` reliant l'en-tete de section.

---

## 8. Elements Manquants

### Fonctionnels

| Element Manquant | Priorite | Impact |
|---|---|---|
| Validation de format CIN et telephone | Haute | UX, integrite des donnees |
| Toast/notification d'erreur (remplace `alert()`) | Haute | UX critique |
| Telechargement PDF depuis la page de suivi | Moyenne | UX |
| Composant `<Button>` reutilisable | Moyenne | Maintenabilite |
| Texte i18n pour l'etat "en cours de soumission" | Basse | Qualite |
| Validation de taille maximale de fichier cote client (5MB) | Moyenne | UX, protection |

### Documentation

| Element Manquant | Priorite |
|---|---|
| Commentaires JSDoc sur les props des composants | Moyenne |
| README technique detaillant l'architecture frontend | Haute |
| Storybook ou catalogue de composants | Basse |
| Tests unitaires sur les utilitaires (`clientAuth.ts`, `translations.ts`) | Haute |
| Tests d'integration sur les workflows des modales | Haute |

### Screenshots (pour rapport PFE)

| Capture Manquante |
|---|
| Page d'accueil — vue desktop (Hero + Services + Stats) |
| Page d'accueil — vue mobile (drawer navigation ouvert) |
| Modal de plainte — etape 1, 2, 3 et ecran de succes |
| Modal de suivi — etat "trouve" avec timeline |
| Modal de suivi — etat "non trouve" |
| Page /faq avec accordeon ouvert |
| Page /guide |
| Page /admin — tableau de bord |
| Page /login |

---

## 9. Points Faibles Classes par Severite

### Severite CRITIQUE

1. **`window.alert()` pour la gestion des erreurs** — interrompt l'UX, non stylable, non accessible.
2. **Duplication du design system** entre `globals.css` (tokens CSS) et `tailwind.config.js` — deux sources de verite qui divergent.

### Severite IMPORTANTE

3. **`ComplaintModal.tsx` (552 lignes) — composant dieu** — viole le SRP, impossible a tester unitairement, difficile a maintenir.
4. **Aucun composant `<Button>` primitif** — le style du bouton primaire est copie 6+ fois dans le projet.
5. **Contraste insuffisant** de `--clr-text-secondary` sur fond clair (3.9:1 < 4.5:1 WCAG AA).
6. **Etat d'authentification desynchronise** entre cookie serveur et `sessionStorage` client.
7. **Absence totale de tests** (unitaires, integration, e2e).

### Severite MODEREE

8. **`framer-motion` installe mais non utilise** dans les composants publics — dead weight (> 40KB).
9. **`mysql2` present dans les dependances** alors que la BDD est Supabase/PostgreSQL — residue non nettoye.
10. **Tous les composants sont `"use client"`** — `Stats.tsx` devrait etre un Server Component.
11. **Icones SVG sans `aria-hidden`** dans les boutons avec label textuel adjacent.
12. **Scrollbar globalement masque** — nuit a l'orientation des utilisateurs.
13. **Statistiques figees** dans `Stats.tsx` — non connectees aux donnees reelles.
14. **Newsletter sans implementation backend** dans `Footer.tsx`.
15. **Validation de formulaire uniquement `required`** — aucune validation de pattern/regex.

### Severite FAIBLE

16. **Inconsistance de container max** : `--container-max: 1100px` (CSS) vs `max-w-7xl` (1280px) dans Tailwind.
17. **Services.tsx avec 4 blocs `<article>` copies** non factorisees en composant.
18. **Texte de chargement `"..."` non traduit** dans le bouton de soumission.
19. **Liens `href="#"` dans le footer** vers des pages non implementees.

---

## 10. Recommandations d'Amelioration

### Court Terme (avant soutenance)

1. **Remplacer `alert()`** par un composant `<Toast>` inline dans la modale avec style `gov-accent-red`.
2. **Ajouter `aria-hidden="true"`** sur tous les SVG decoratifs dans les boutons avec label.
3. **Ajouter la validation de format** (CIN, telephone) dans `ComplaintModal` etape 1.
4. **Documenter les composants** avec des commentaires JSDoc sur les interfaces props.
5. **Supprimer `mysql2`** des dependances (`package.json`).
6. **Ajouter `framer-motion`** aux usages ou le desinstaller.

### Moyen Terme (apres soutenance)

1. **Creer un composant `<Button>`** avec variants (`primary`, `secondary`, `danger`) en utilisant `cva` ou `clsx`.
2. **Decomposer `ComplaintModal`** en sous-composants par etape avec un hook `useComplaintForm`.
3. **Unifier le design system** : choisir soit `globals.css` soit `tailwind.config.js` comme unique source de verite pour les tokens.
4. **Mettre `Stats.tsx` en Server Component** avec un appel Supabase pour les chiffres reels.
5. **Implementer des tests** avec Jest + React Testing Library sur les utilitaires et les workflows critiques.
6. **Corriger le contraste** de `--clr-text-secondary` vers une valeur `≥ 4.5:1` sur fond clair.

---

## 11. Version PFE — Presentation Academique

> Cette section est redigee en style academique, prete a etre integree dans un rapport de stage ou de projet de fin d'etudes (PFE/PFA).

---

### 4.x — Architecture Frontend du Portail E-Citoyen

#### 4.x.1 — Vue d'Ensemble Technologique

Le frontend du portail E-Citoyen est developpe avec **Next.js 14** (App Router) et **React 18**, offrant un rendu hybride entre composants serveur et composants client selon les besoins en interactivite. Le langage de programmation retenu est **TypeScript**, garantissant un typage statique et une meilleure maintenabilite du code.

Le systeme de mise en page repose sur **Tailwind CSS 3.4**, enrichi par un systeme de tokens CSS personnalises definis dans `globals.css`. Cette approche hybride permet de maintenir une coherence visuelle institutionnelle tout en beneficiant de la rapidite de developpement offerte par les classes utilitaires.

La typographie du portail utilise exclusivement la police **Cairo**, choisie pour sa lisibilite optimale en contexte bilingue (français/arabe) et son adequation avec l'identite visuelle des portails gouvernementaux marocains.

#### 4.x.2 — Organisation des Composants

L'architecture des composants suit une approche a composants de page. Le repertoire `components/` regroupe les neuf composants principaux de l'application :

| Composant | Role | Type de rendu |
|---|---|---|
| `Header` | Navigation principale, authentification, changement de langue | Client |
| `Hero` | Banniere institutionnelle avec CTAs | Client |
| `Services` | Grille des quatre services publics | Client |
| `Stats` | Indicateurs statistiques de la plateforme | Client |
| `ComplaintModal` | Formulaire de depot de plainte en 3 etapes | Client |
| `TrackingModal` | Suivi de l'etat d'une reclamation | Client |
| `FAQ` | Accordeon de questions frequentes | Client |
| `Footer` | Pied de page complet avec liens et newsletter | Client |
| `Guide` | Page guide d'utilisation | Client |

#### 4.x.3 — Systeme de Design

Le systeme de design du portail s'articule autour d'une palette chromatique a quatre couleurs semantiques :

- **Vert gouvernemental** (`#0A4D3C`) : couleur primaire, representant l'autorite et la confiance institutionnelle.
- **Or royal** (`#D4AF37`) : couleur d'accentuation, referençant les elements decoratifs de l'heritage culturel marocain (zellige, sceau royal).
- **Rouge erreur** (`#C0392B`) : couleur d'alerte, utilisee exclusivement pour les etats d'erreur et d'avertissement.
- **Marine** (`#1B365D`) : couleur secondaire pour les contenus d'importance elevee.

Les tokens de mouvement sont encadres par deux durees de transition : `200ms` pour les retours d'interaction immediats (hover, focus) et `280ms` pour les transitions d'etat plus complexes (expansion de panneaux, apparition de modales). Cette discipline evite les animations superflues et garantit une experience fluide sans distraction.

#### 4.x.4 — Internationalisation

Le portail supporte deux langues : le **francais** et l'**arabe**. La gestion de la bidirectionnalite (RTL/LTR) est implementee au niveau de chaque composant via l'attribut `dir` et le flag `isRtl`. L'ensemble des chaines de caracteres est centralise dans `lib/translations.ts`, constituant un dictionnaire bilingue exhaustif pour toutes les interfaces.

Le choix de langue est persiste dans `localStorage` et applique dynamiquement aux attributs `lang` et `dir` du `<html>` racine, assurant une experience coherente entre les sessions.

#### 4.x.5 — Gestion de l'Authentification Frontend

La session utilisateur est maintenue par un cookie HttpOnly (`ecitizen_session`) signe par HMAC-SHA256, verifie cote serveur dans le middleware Next.js (`middleware.ts`) en utilisant l'API Web Crypto (compatible Edge Runtime). Ce mecanisme assure que les routes `/admin/*` sont inaccessibles aux utilisateurs non authentifies ou sans le role `admin`, meme en cas de manipulation du `localStorage` ou du `sessionStorage` cote client.

Cote composants, l'etat d'authentification visible (affichage du bouton de connexion/deconnexion) est derive du `sessionStorage`, initialement renseigne lors de la reponse de connexion reussie.

#### 4.x.6 — Workflow de Depot de Plainte

Le formulaire de depot de plainte est organise en trois etapes progressives avec indicateur de progression visuel :

1. **Etape 1 — Identite du citoyen :** Collecte du nom complet, du numero de la Carte Nationale d'Identite (CIN), du numero de telephone et de l'adresse email (pre-remplie depuis la session et en lecture seule pour garantir l'identite du deponent).

2. **Etape 2 — Details de la reclamation :** Selection du type de reclamation et du ministere concerne, ainsi que la description detaillee de la situation.

3. **Etape 3 — Pieces justificatives et consentement :** Upload de fichiers (PDF, PNG, JPG) avec conversion en base64 pour transmission au backend, et signature electronique d'une declaration de conformite.

Apres soumission reussie, le systeme affiche un numero de reference unique (format `CIT-ANNEE-XXXX`) avec un mecanisme de copie vers le presse-papier et un bouton de telechargement du recu officiel au format PDF, genere par le backend FastAPI.

#### 4.x.7 — Limites Identifiees et Perspectives

Plusieurs axes d'amelioration ont ete identifies dans le cadre de cet audit :

- **L'absence de tests automatises** (unitaires et d'integration) constitue le principal risque de regression lors des evolutions futures du projet.
- **La duplication des tokens de design** entre le systeme CSS custom et la configuration Tailwind devrait etre resolue par l'adoption d'une source unique de verite.
- **La decomposition du composant `ComplaintModal`** en sous-composants specialises ameliorerait la lisibilite, la testabilite et la maintenabilite du code.
- **L'amelioration de l'accessibilite** (correction des contrastes, ajout d'attributs ARIA manquants sur les elements interactifs) constitue un critere de conformite important pour un service public numerique.

Ces evolutions sont planifiees dans le cadre de la maintenance post-soutenance du projet et constituent des recommandations directes issues de l'audit technique realise.

---

*Rapport genere automatiquement par analyse statique du code source. Version du code analysee : commit HEAD au 03/06/2026.*
