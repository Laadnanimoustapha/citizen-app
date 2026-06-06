# Rapport d'Evaluation de l'Integration et de l'Architecture des API
**Rapport d'audit architectural et d'integration — Niveau Senior Software Architect**
**Projet :** Portail Marocain de Gestion des Reclamations Citoyennes (E-Citizen)

---

## Score Global : 5.0 / 10

| Axe d'Evaluation | Note | Statut |
| :--- | :--- | :--- |
| Architecture des API | 5.5 / 10 | Modele Backend-For-Frontend (BFF) bien defini, mais logique d'affaires splittee et dependance reseau inter-nuages. |
| Conception des Endpoints | 5.0 / 10 | Endpoints REST fonctionnels, mais manque de pagination, de filtrage avance au niveau base de donnees et incoherences de generation de cles. |
| Flux de Requete / Reponse | 4.0 / 10 | Traitement synchrone trop complexe. Risque eleve de depassement de temps de reponse (Timeout) sur plateforme Serverless (Vercel). |
| Gestion des Erreurs | 5.0 / 10 | Capture d'exceptions de base implementee, mais manque de granularite et format de retour d'erreur incoherent entre les proxys. |
| Securite des Transports et Flux | 4.5 / 10 | Securisation des routes admin par jeton HMAC et en-tete, mais absence de validation d'entrees (XSS/HTML) et fail-open sur rate limiting. |
| Documentation de l'API | 5.0 / 10 | Generation OpenAPI automatique de base sur FastAPI (bloquee par le proxy), mais documentation Next.js inexistante. |
| Performance et Latence | 4.5 / 10 | Execution sequentielle double-hop reseau (Client -> Next.js -> FastAPI -> BDD/Storage/SMTP) engendrant une forte latence. |

---

## 1. Elements Manquants

*   **Traitement Asynchrone (Queue / Task Broker) :** Absence de file d'attente de messages (ex. Celery, BullMQ ou Redis Queue) pour executer les tâches lentes (generation de PDF, upload Supabase, envoi d'e-mail) en arriere-plan.
*   **Transactions Distribuees ou Double-Ecriture Securisee :** Manque d'un mecanisme de rollback ou d'une transaction globale garantissant que si l'upload de piece jointe echoue, la plainte n'est pas inseree de maniere tronquee (incoherence de donnees).
*   **Pagination et Tri sur les Endpoints Administratifs :** Pas de parametres `page`, `limit`, ou `sort` sur la route de recuperation globale des plaintes administratives, menant a une possible saturation memoire du serveur lors de la croissance des donnees.
*   **Desinfecteur de Contenu (Input Sanitization) :** Aucun middleware pour assainir les payloads JSON contre les injections HTML/CSS dans le moteur de rendu PDF et e-mail.
*   **Specification OpenAPI complete et publique :** Pas de documentation accessible decrivant le contrat d'interface (API Contract) du serveur Next.js.

---

## 2. Points Faibles (Failles Architecturales)

### 2.1 Traitement Synchrone Cascade et Risque de Serverless Timeout
*   **Description :** Lors du depot d'une plainte (`/api/complaints/submit`), le gestionnaire de route Next.js effectue de maniere synchrone et sequentielle :
    1. La reception de la requete.
    2. La generation locale du PDF en base64.
    3. L'appel HTTP externe vers le backend FastAPI.
    4. La validation du rate-limiting via Redis par FastAPI.
    5. L'insertion MySQL.
    6. L'upload de multiples fichiers base64 vers Supabase Storage.
    7. L'envoi d'e-mail avec piece jointe via Gmail SMTP.
*   **Impact :** La somme de ces temps de latence reseau cumulatifs (plusieurs appels HTTP double-hop inter-nuages) depasse regulierement les 5 a 8 secondes. Sur les plateformes d'hebergement serverless comme Vercel (Hobby Tier), le temps maximal d'execution d'une fonction est de 10 secondes. Le moindre ralentissement de la base de donnees, de l'API Supabase ou de Gmail SMTP provoque une erreur `504 Gateway Timeout` pour le citoyen, alors que la transaction a pu partiellement s'executer en base de donnees.

### 2.2 Echange Inefficace de Donnees par Encodage Base64
*   **Description :** Les pieces jointes et le document PDF genere sont convertis en chaines de caracteres Base64 pour etre integres directement dans le corps JSON des requetes POST HTTP.
*   **Impact :** L'encodage Base64 augmente la taille brute des donnees d'environ 33%. Pour un depot comportant plusieurs pieces jointes lourdes (ex: scans de documents d'identite, photos de preuve), la requete depasse rapidement la limite de taille des fonctions Vercel (4.5 Mo). De plus, cela impose une forte pression memoire (Garbage Collection) sur le processus Node.js et FastAPI qui doivent encoder/decoder ces buffers en memoire vive.

### 2.3 Dispersion de la Logique d'Affaires (Split Responsibility)
*   **Description :** La responsabilite de generation des cles de reference (`CIT-2026-XXXX`) et des documents de preuve PDF incombe au serveur Next.js, tandis que la persistance et le stockage physique incombent au serveur FastAPI.
*   **Impact :** Les regles metiers sont divisees entre deux technologies distinctes (TypeScript/Node et Python/FastAPI). Si le format du PDF ou le format de la cle de reference evolue, les modifications doivent etre orchestrees de maniere synchrone sur les deux projets pour eviter les ruptures de contrat d'API.

### 2.4 Mode de Securite Degradable (Rate Limiting Fail-Open)
*   **Description :** Dans le backend FastAPI, si l'appel a l'instance Upstash Redis echoue, le systeme loggue l'erreur mais continue l'execution (`Fail open`).
*   **Impact :** Bien que cela preserve l'experience utilisateur en cas de panne de cache, un attaquant peut deliberement saturer le serveur Upstash Redis ou exploiter une indisponibilite temporaire pour contourner completement la protection contre le deni de service et saturer la base de donnees MySQL d'enregistrements spam.

---

## 3. Ameliorations Proposees

1.  **Transition vers un Modele Asynchrone par File d'Attente (Queue-Based Processing) :**
    Modifier l'architecture de soumission pour adopter un flux non bloquant :
    *   La route de soumission enregistre immediatement la plainte en base de donnees MySQL avec un statut `pending` et retourne directement un code `202 Accepted` au client avec le numero de reference.
    *   Un worker d'arriere-plan (background worker) traite les tâches lourdes de maniere asynchrone : generation du document PDF, televersement vers le stockage persistant, et expedition du courriel de confirmation.
2.  **Remplacement du Base64 par le Telechargement par URL Signee (Presigned URLs) :**
    Au lieu de faire transiter les fichiers binaires sous forme de texte Base64 à travers les serveurs Next.js et FastAPI, le client demande d'abord des URL de telechargement signees de maniere ephemere pour Supabase Storage, y envoie directement ses fichiers de maniere securisee, puis envoie uniquement les meta-donnees (URL de stockage) a l'API de soumission.
3.  **Unification de la Logique Applicative sur le Backend :**
    Deplacer la generation de PDF et la generation de reference de maniere exclusive cote FastAPI. Le serveur Next.js doit jouer un role de passerelle d'authentification et de routage (Proxy pur) sans modifier ou generer de donnees metier.
4.  **Pagination Obligatoire sur les Listes de Donnees :**
    Introduire la clause SQL `LIMIT` et `OFFSET` sur l'API `/admin/complaints` pour forcer un affichage pagine et securiser le serveur contre les fuites memoire induites par des requetes de recherche trop larges.
5.  **Securisation des Variables d'Entrees Contre les Attaques par Injection de Contenu :**
    Ajouter un validateur de chaine nettoyant les caracteres HTML/JS avant toute injection dans les modeles de courriel Nodemailer et de document PDF.

---

## 4. Rapport Academique (Pret pour le Rapport de PFE)

### 4.z — Architecture d'Integration et Communication Inter-Services

#### 4.z.1 — Cartographie de l'Architecture Reseau (BFF Pattern)

L'architecture applicative s'appuie sur le patron de conception **Backend-For-Frontend (BFF)**. Le serveur Next.js agit comme un serveur mandataire (API Gateway) pour le client web, gerant la session utilisateur et masquant les points d'acces direct du backend FastAPI (heberge separement sur Hugging Face Spaces).

```
[Navigateur Citoyen]
       |
       |  POST /api/complaints/submit (HTTPS)
       v
[Next.js Gateway (Vercel)]
       |
       |-- 1. Genere PDF & Cle de Reference
       |-- 2. Transmet payload JSON + Binaires Base64 (HTTP/HTTPS)
       v
[FastAPI Backend (Hugging Face)]
       |
       |-- 3. Interroge Redis (Upstash) -> Rate Limiting
       |-- 4. INSERT INTO complaints (Aiven MySQL)
       |-- 5. Upload Fichiers (Supabase Storage)
       v
[Next.js Gateway (Vercel)]
       |-- 6. Envoi de mail de confirmation (Gmail SMTP)
       |-- 7. Retourne succes HTTP 200 au citoyen
       v
[Navigateur Citoyen]
```

Cette structure assure que les cles d'API sensibles (Supabase, Aiven, Upstash, Gmail) ne sont jamais exposees au client. Cependant, elle cree un double-hop reseau (Client -> Next.js -> FastAPI) augmentant la latence globale d'execution.

#### 4.z.2 — Evaluation de la Robustesse et Analyse des Risques Systemes

##### 4.z.2.1 — Latence cumulative et vulnerabilite aux depassements de delais (Timeouts)
L'interaction synchrone etablie lors de la creation d'un dossier expose l'infrastructure a des pannes en cascade. L'enchainement d'appels d'API externes (FastAPI, Redis, MySQL, Supabase, Gmail SMTP) cree un couplage fort entre ces services. Soit $T_{total}$ le temps de reponse percu par l'utilisateur :
$$T_{total} = T_{next} + T_{fastapi} + T_{redis} + T_{mysql} + T_{supabase} + T_{smtp}$$
Si l'un des tiers reseau presente une congestion, la requete Next.js reste en attente. Sur un environnement serverless (Next.js Edge/Serverless Functions), cette attente depasse regulierement le seuil de coupure du service (10 secondes sur Vercel Hobby), interrompant le flux alors meme que les ecritures en base de donnees ont pu etre effectuees (etat de transaction indetermine).

##### 4.z.2.2 — Inefficacite de transfert de donnees par encodage textuel
Le transfert des fichiers de preuve sous forme de donnees base64 dans le corps de la requete JSON represente une faiblesse d'optimisation reseau. L'encodage augmente la taille du message de $\approx 33\%$, ce qui sature la bande passante lors de l'envoi de documents volumineux. De plus, la conversion de ces chaines en memoire vive necessite des etapes d'allocation et de deserialisation CPU-intensives de part et d'autre des serveurs d'API.

##### 4.z.2.3 — Fail-Open du mecanisme de limitation de requetes (Rate Limiting)
Le controle de saturation base sur Redis est structure avec une politique de type `fail-open`. En cas d'erreur reseau ou d'indisponibilite du service de cache Upstash, FastAPI ignore l'exception pour permettre la soumission du formulaire. Bien que cette solution favorise la disponibilite utilisateur, elle constitue une faille de stabilite de la couche de persistance, permettant a un robot de saturer le serveur MySQL sous-jacent en cas de desynchronisation de la base de cache.

#### 4.z.3 — Plan de Restructuration Architectural (Modele Asynchrone)

Pour resoudre les limitations de latence et de couplage synchrone, une architecture orientee evenements (Event-Driven Architecture) est preconisee.

```mermaid
sequenceDiagram
    participant Citoyen as Navigateur Citoyen
    participant Gateway as Next.js Gateway
    participant Backend as FastAPI Backend
    participant DB as Aiven MySQL
    participant Queue as Redis Message Queue
    participant Worker as Background Worker
    participant Storage as Supabase Storage

    Citoyen->>Gateway: POST /api/complaints/submit
    Note over Gateway: Verification Session
    Gateway->>Backend: Forward Request Metadata (sans binaires)
    Backend->>DB: INSERT INTO complaints (Status: Pending)
    Backend->>Queue: Push Task (ID Plainte, Fichiers References)
    Backend-->>Gateway: HTTP 202 (Accepted + Reference)
    Gateway-->>Citoyen: Affiche ecran de confirmation immediate

    Note over Worker: Consomme evenement dans la file
    Worker->>Storage: Televerse binaires depuis cache temporaire
    Worker->>DB: Update Status -> Submitted
    Worker->>Gateway: Trigger Email Dispatch
    Note over Gateway: Send Mail via SMTP
```

Ce modele asynchrone decharge immediatement le flux utilisateur en deleguant le traitement des binaires et l'envoi des courriels a un processus detache, assurant un temps de reponse utilisateur inferieur a 200 millisecondes et preservant le serveur contre les blocages de connexions.
