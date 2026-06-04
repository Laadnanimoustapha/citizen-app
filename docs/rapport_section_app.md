# Section Applicative : Conception, Architecture et Audit Technique de la Plateforme E-Citizen

Cette section présente l'architecture technique, la modélisation de la base de données, la réalisation des parcours utilisateurs et les résultats de l'audit de sécurité et de performance menés sur la plateforme E-Citizen.

---

## 1. Contexte Technique et Architecture de l'Application E-Citizen

### 1.1. Architecture Globale (Pattern BFF - Backend For Frontend)

La plateforme E-Citizen repose sur le patron d'architecture **BFF (Backend-For-Frontend)**. Ce choix de conception permet de séparer les préoccupations liées à l'interface utilisateur de la logique d'arrière-plan et d'optimiser l'expérience utilisateur dans un contexte serverless.

L'architecture se décompose en trois couches principales :
1. **Couche Présentation (Client)** : Une application monopage interactive développée avec React et Next.js, supportant le bilinguisme (français/arabe) et s'adaptant dynamiquement au sens de lecture (RTL/LTR).
2. **Couche d'Accouplement (BFF Next.js API Routes)** : Déployée sur Vercel Serverless, elle sert de passerelle d'API (API Gateway). Elle gère l'authentification sans état (sessions signées HMAC-SHA256), la génération à la volée des reçus officiels au format PDF, l'envoi d'e-mails de notification via protocole SMTP et l'interaction avec le stockage objet Supabase.
3. **Couche Service (Core API FastAPI)** : Déployée sous forme de conteneur Docker sur Hugging Face Spaces. Cette API en Python (3.10) exécute la logique métier centrale, interagit avec la base de données MySQL hébergée sur Aiven, applique un filtrage et une validation stricte sur les fichiers d'entrée et gère l'exécution du modèle d'apprentissage profond (LSTM) de génération de mots de passe (système REMAKA).

[Insérer Figure 1 : Diagramme de flux d'architecture globale (Client <-> Next.js BFF <-> FastAPI Core API <-> Services Externes)]

---

### 1.2. Justifications Techniques des Choix Technologiques

Le tableau ci-dessous résume et justifie la sélection de chaque composant de la pile technique par rapport aux alternatives courantes du marché :

| Technologie Choisie | Rôle Applicatif | Justification par rapport aux alternatives |
| :--- | :--- | :--- |
| **Next.js 14 (App Router)** | Framework Frontend & BFF | Offre un routage basé sur les répertoires hyper-performant, une exécution hybride (Server Components pour le rendu rapide, Client Components pour les formulaires), et des API Routes intégrées remplaçant un serveur Node.js dédié. |
| **FastAPI (Python)** | API Métier Centrale | Nettement plus performant et léger que Django ou Flask pour l'exposition de micro-services REST. La validation automatique via Pydantic garantit que seuls les types corrects de données atteignent la base de données. |
| **Aiven MySQL** | Stockage Relationnel | Version managée de MySQL garantissant une haute disponibilité, des connexions SSL chiffrées par défaut et des sauvegardes automatiques sans surcoût opérationnel. |
| **Supabase Storage** | Stockage d'Objets (Fichiers) | Fournit une API simple pour l'envoi et la récupération sécurisée de fichiers volumineux (pièces jointes des citoyens, rapports de résolution), évitant de surcharger la base de données relationnelle avec des données binaires (BLOBs). |
| **Upstash Redis** | Cache NoSQL et Limitation de Débit | Base de données en mémoire accessible via protocole HTTP REST, idéale pour implémenter un limiteur de débit (Rate Limiter) par fenêtre glissante dans un environnement serverless (Vercel) sans maintenir de connexion TCP persistante. |

---

## 2. Conception de la Base de Données et Analyse Relationale

### 2.1. Audit du Schéma de Production Initial (MVP)

Le schéma initial mis en production pour la version minimale viable (MVP) d'E-Citizen comprenait trois tables physiques : `users`, `complaints` et `complaint_attachments`.

```sql
-- Extrait du schéma de production MVP (database/schema.sql)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_number VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    cin VARCHAR(50) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    complaint_type VARCHAR(255) NOT NULL,
    ministry VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'submitted',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE complaint_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);
```

---

### 2.2. Analyse de la Normalisation (1NF, 2NF, 3NF) et Risques d'Intégrité

L'évaluation de la structure MVP a mis en évidence plusieurs violations des formes normales (FN) d'Edgar F. Codd, posant des risques d'anomalies de mise à jour et de perte d'intégrité :

1. **Première Forme Normale (1NF)** :
   * *Règle* : Chaque attribut doit contenir une valeur atomique et il ne doit pas y avoir de groupes répétitifs.
   * *Violation* : La table `complaints` mélange les données de l'identité du citoyen (`full_name`, `cin`, `phone`, `email`) avec les données intrinsèques à la réclamation. Si un citoyen dépose dix réclamations distinctes, ses coordonnées personnelles sont dupliquées et stockées à chaque occurrence, ce qui augmente le risque d'incohérences si l'une des valeurs (ex: numéro de téléphone) est mise à jour pour un dépôt mais pas pour les autres.
2. **Deuxième Forme Normale (2NF)** :
   * *Règle* : Le schéma doit être en 1NF et tout attribut n'appartenant pas à la clé primaire doit dépendre entièrement de cette clé primaire.
   * *Violation* : Dans la table `complaints`, les attributs du citoyen dépendent fonctionnellement de l'identité du citoyen (identifié par son CIN ou son email), et non de la clé primaire `id` de la réclamation. Il existe donc une dépendance partielle.
3. **Troisième Forme Normale (3NF)** :
   * *Règle* : Le schéma doit être en 2NF et aucun attribut non clé ne doit dépendre d'un autre attribut non clé par transitivité.
   * *Violation* : La colonne `ministry` et la colonne `complaint_type` sont stockées sous forme de chaînes de caractères brutes. Si le nom d'un ministère change, il faut parcourir l'ensemble de la table `complaints` pour effectuer une modification textuelle, ce qui viole le principe de dépendance directe. De plus, il n'y a pas d'historique des changements d'état (`status_history`), rendant impossible le calcul des délais de traitement entre les différentes phases du cycle de vie.

---

### 2.3. Modélisation Cible Normalisée (Schéma à 9 Tables)

Pour pallier les faiblesses du schéma initial, une modélisation cible respectant rigoureusement la troisième forme normale (3NF) a été conçue. Ce modèle sépare clairement les entités métiers (Citoyens, Administrateurs, Ministères, Typologies de réclamations) et met en œuvre une table de traçabilité pour les états de traitement.

[Insérer Figure 2 : Diagramme Entité-Association (ERD) du schéma cible normalisé à 9 tables]

La structure logique détaillée des tables du schéma cible se présente comme suit :

1. **`citizens`** : Persiste l'identité unique des usagers (citoyens). La clé naturelle `cin` est protégée par une contrainte d'unicité.
   * Attributs : `id` (PK), `full_name`, `cin` (UNIQUE), `phone`, `email` (INDEX), `password_hash`, `created_at`.
2. **`admins`** : Gère les comptes d'accès du personnel administratif.
   * Attributs : `id` (PK), `full_name`, `email` (UNIQUE), `password_hash`, `role` (ENUM: superadmin, admin, agent), `ministry_id` (FK), `is_active`, `created_at`.
3. **`ministries`** : Référentiel des ministères partenaires de la plateforme.
   * Attributs : `id` (PK), `name_fr`, `name_ar`, `slug` (UNIQUE), `is_active`.
4. **`complaint_types`** : Nomenclature officielle des types de demandes/plaintes.
   * Attributs : `id` (PK), `label_fr`, `label_ar`, `slug` (UNIQUE).
5. **`complaints`** : Contient le cœur de la réclamation, relié par clés étrangères aux entités associées.
   * Attributs : `id` (PK), `reference_number` (UNIQUE), `citizen_id` (FK), `complaint_type_id` (FK), `ministry_id` (FK), `description` (TEXT), `current_status` (ENUM), `consent_given` (BOOLEAN), `assigned_agent_id` (FK), `submitted_at`, `resolved_at`.
6. **`complaint_attachments`** : Liste les métadonnées des documents téléchargés par le citoyen.
   * Attributs : `id` (PK), `complaint_id` (FK), `original_filename`, `storage_url`, `file_size_bytes`, `mime_type`, `uploaded_at`.
7. **`status_history`** : Enregistre chaque transition d'état de la plainte pour alimenter l'historique et la timeline de suivi.
   * Attributs : `id` (PK), `complaint_id` (FK), `old_status` (ENUM), `new_status` (ENUM), `changed_by_user_id` (FK, nullable pour les actions système), `note` (TEXT), `changed_at`.
8. **`resolution_reports`** : Stocke les détails administratifs de la résolution de la plainte.
   * Attributs : `id` (PK), `complaint_id` (FK), `details` (TEXT), `signatory`, `resolved_at`, `pdf_url`.
9. **`otp_codes`** : Enregistre les codes de validation à usage unique pour l'enrôlement ou le suivi.
   * Attributs : `id` (PK), `email` (INDEX), `code` (VARCHAR), `purpose` (VARCHAR), `expires_at`, `verified` (BOOLEAN).

---

### 2.4. Stratégie d'Indexation pour les Performances

Afin de garantir des temps de réponse sous la seconde, en particulier lors des recherches administratives ou des chargements de la timeline, des index secondaires spécifiques ont été définis sur les clés de recherche fréquentes :

```sql
-- Index de recherche unique pour le suivi citoyen
CREATE UNIQUE INDEX idx_complaints_ref ON complaints(reference_number);

-- Index pour accélérer le filtrage par statut et par ministère dans le dashboard
CREATE INDEX idx_complaints_status_ministry ON complaints(current_status, ministry_id);

-- Index d'unicité pour empêcher la création de doublons citoyens sur le numéro de CIN
CREATE UNIQUE INDEX idx_citizens_cin ON citizens(cin);

-- Index chronologique pour l'affichage ordonné de l'historique d'une réclamation
CREATE INDEX idx_status_history_complaint_date ON status_history(complaint_id, changed_at DESC);
```

---

## 3. Réalisation Technique et Flux Applicatifs

### 3.1. Structure du Portail et Parcours Utilisateur

L'interface utilisateur d'E-Citizen s'organise autour de quatre pages principales structurées sous l'App Router de Next.js :

* **Page d'Accueil (`/`)** : Vitrine institutionnelle bilingue. Elle intègre des statistiques animées grâce à Framer Motion, un accordéon d'aide (FAQ), et donne accès aux deux modales principales : le dépôt de plainte et le formulaire d'accès rapide au suivi.
* **Formulaire de Dépôt (`ComplaintModal.tsx`)** : Un assistant de saisie en trois étapes (stepper) guidant l'utilisateur de manière intuitive :
  1. *Étape 1 : Informations personnelles* (Nom, Prénom, CIN, Téléphone, E-mail).
  2. *Étape 2 : Détails de la réclamation* (Type de plainte, Ministère ciblé, Description textuelle détaillée).
  3. *Étape 3 : Pièces justificatives et consentement légal* (Téléchargement par glisser-déposer de documents PDF/images de moins de 5 Mo et acceptation de la charte de traitement des données personnelles).
* **Page de Suivi (`/track`)** : Permet au citoyen de consulter l'avancement de son dossier en saisissant son numéro de référence unique (ex: `CIT-2026-0001`). Elle affiche une frise chronologique (timeline) dynamique détaillant les étapes franchies (Soumise, En cours d'examen, Résolue).
* **Portail Administratif (`/admin`)** : Tableau de bord sécurisé destiné aux agents ministériels et super-administrateurs. Il offre des indicateurs clés de performance (KPIs) en temps réel, une table de données triable et filtrable avec pagination, des actions de traitement groupées (bulk actions) et un volet latéral (drawer) d'examen des plaintes incluant un aperçu direct des pièces justificatives.

---

### 3.2. Flux de Soumission Asynchrone des Réclamations

Dans la conception initiale de l'application, le dépôt d'une plainte déclenchait un traitement en cascade synchrone : écriture dans la base de données, chargement des fichiers vers Supabase Storage, appel à un service de génération de code QR, rendu du reçu PDF par Next.js, et enfin envoi d'un e-mail SMTP au citoyen. Ce processus dépassait régulièrement le temps de réponse limite de 10 secondes imposé par la plateforme d'hébergement Vercel Serverless, provoquant des erreurs d'exécution pour les usagers.

Pour résoudre ce goulot d'étranglement, le flux a été asynchronisé :

```text
[Navigateur Citoyen]
      |
      | 1. Envoie le formulaire (POST /api/complaints/submit)
      v
[Next.js API Gateway (BFF)]
      |
      | 2. Valide la structure de la requête (Schéma Pydantic)
      | 3. Insère rapidement la réclamation brute en base de données (MySQL)
      | 4. Retourne immédiatement un code HTTP "202 Accepted" avec le numéro de référence
      v
[Navigateur Citoyen] <-- Affiche l'écran de succès instantanément
      |
      | (En arrière-plan sur le serveur)
      v
[FastAPI BackgroundTasks]
      |
      | 5. Télécharge les pièces jointes vers le stockage privé Supabase
      | 6. Génère l'empreinte de sécurité et le fichier PDF officiel (bilingue)
      | 7. Assemble l'e-mail de confirmation (Nodemailer)
      | 8. Envoie l'e-mail contenant le reçu PDF officiel en pièce jointe
```

Cette architecture asynchrone réduit le temps de blocage de l'interface utilisateur de 12 secondes à moins de 450 millisecondes, éliminant totalement les risques de timeout sur les fonctions serverless.

---

### 3.3. Module d'Intelligence Artificielle de Génération de Mots de Passe (REMAKA)

Pour encourager les utilisateurs à utiliser des mots de passe robustes lors de leur enregistrement sur le portail citoyen, le système intègre un générateur de mots de passe intelligent nommé **REMAKA-SGOP-1M**.

Le modèle de génération d'intelligence artificielle est intégré dans le module `backend/SGP.py`.

#### Architecture du Modèle
* **Type de Réseau** : Réseau de neurones récurrents (RNN) basé sur des cellules **LSTM (Long Short-Term Memory)** empilées.
* **Nombre de Couches** : Deux couches LSTM (la première à 256 unités avec retour de séquence, la seconde à 128 unités).
* **Régularisation** : Couche de Dropout à 20 % après chaque couche LSTM pour éviter le surapprentissage.
* **Couche de Sortie** : Couche Dense avec fonction d'activation Softmax sur un dictionnaire de 77 caractères uniques.
* **Nombre Total de Paramètres** : 1 647 209 paramètres (dont 549 069 paramètres entraînables).

#### Entraînement et Entrée/Sortie
Le modèle a été entraîné sur 30 époques avec un optimiseur Adam et une fonction de perte d'entropie croisée catégorielle sur un jeu de données de 206 984 mots de passe robustes issus du fichier `combined_passwords.csv`.

* **Entrée** : Une séquence de départ de 15 caractères.
* **Sortie** : Une prédiction séquentielle de caractères générant un mot de passe conforme au modèle linguistique sécurisé (structure : Adjectif + Nom + Chiffres + Symbole de ponctuation). Exemple généré : `SpicySword3917^`.

---

## 4. Audit de Sécurité et Remédiations (Sécurité Applicative et Conformité)

### 4.1. Faille BOLA / IDOR sur le Suivi des Réclamations

Lors de l'audit de sécurité de l'application, une vulnérabilité critique de type **BOLA (Broken Object Level Authorization)** / **IDOR (Insecure Direct Object Reference)** a été détectée sur la route de suivi des plaintes.

#### Analyse de la Vulnérabilité
La route initiale de récupération d'une plainte était `/api/complaints/track/[ref]/route.ts` et ne demandait aucun contrôle d'accès ni authentification.
Le format des numéros de référence était séquentiel et prédictible : `CIT-{ANNEE}-{4_CHIFFRES}` (ex: `CIT-2026-0001` à `CIT-2026-9999`). 
Un attaquant pouvait facilement concevoir un script automatisé pour énumérer les 9 999 combinaisons possibles d'une année donnée. Cette attaque par énumération permettait de siphoner l'intégralité des données personnelles des citoyens stockées en base de données : Nom complet, CIN, e-mail, téléphone et texte détaillé de la plainte (contenant des données sensibles ou des dénonciations).

#### Remédiation Appliquée
Pour contrer cette vulnérabilité majeure, deux mécanismes de sécurité ont été mis en œuvre au niveau de l'API et de l'interface utilisateur :

1. **Masquage dynamique des données personnelles (PII)** :
   La route de suivi compares l'adresse e-mail de la réclamation demandée avec celle de l'utilisateur actuellement authentifié en session (récupérée via la fonction `getCitizenSessionEmail()`).
   * *Si les adresses correspondent* : L'intégralité des détails est renvoyée.
   * *Si les adresses diffèrent (ou si l'utilisateur n'est pas connecté)* : Les champs sensibles (Nom complet, CIN, Téléphone, E-mail) sont masqués au niveau du contrôleur et remplacés par la chaîne de caractères `*** Confidentiel ***`. L'usager anonyme ne peut voir que l'état d'avancement de la plainte et le ministère concerné, empêchant toute fuite de données nominatives.

2. **Vérification d'identité pour le téléchargement du PDF** :
   La route de génération de PDF officiel `/api/complaints/track/[ref]/pdf/route.ts` a été sécurisée. Elle exige désormais dans le corps de la requête POST la fourniture de l'adresse e-mail ou du numéro de CIN associé à la plainte. La génération du document ne s'exécute que si les informations fournies correspondent exactement à l'enregistrement en base de données.

---

### 4.2. Vulnérabilité d'Exécution de Code Arbitraire (RCE) via la Désérialisation Pickle

Dans le script de génération de mots de passe par IA (`backend/SGP.py`), le chargement du modèle de prédiction s'effectuait via la bibliothèque standard Python `pickle`.

```python
# CODE VULNÉRABLE INITIAL (backend/SGP.py)
import pickle

def _load_brain(self):
    # Risque RCE : le fichier modèle pickle peut contenir des instructions malveillantes
    self.model = pickle.load(open('models/remaka_model.pkl', 'rb'))
```

#### Risque Identifié
L'utilisation de `pickle.load()` pour charger des fichiers d'objets sérialisés présente une faille de sécurité critique permettant une **exécution de code à distance (RCE - Remote Code Execution)**. Si un utilisateur malveillant parvient à téléverser un fichier modèle altéré contenant une charge utile de sérialisation malveillante (en surchargeant la méthode magique `__reduce__` de Python), le serveur exécute des commandes système arbitraires dès l'appel de `pickle.load()`.

De plus, le script utilisait le module `random` de Python (générateur Mersenne Twister) pour la sélection des caractères et l'ajout d'entropie, ce qui est prédictible par cryptanalyse et non conforme aux standards de sécurité.

#### Remédiation Appliquée
Le processus de persistance du modèle d'intelligence artificielle a été modifié pour utiliser le format natif de Keras :
* **Chargement sécurisé** : Remplacement de `pickle.load()` par la fonction native de TensorFlow Keras `tf.keras.models.load_model('models/remaka_model.keras')`, qui charge les poids du réseau et la structure du graphe sans exécuter de code Python arbitraire.
* **Entropie robuste (CSPRNG)** : Remplacement de l'utilisation du module `random` par le module standard `secrets` de Python, qui exploite le générateur de nombres aléatoires cryptographiquement sécurisé du système d'exploitation (CSPRNG), conforme aux recommandations du NIST.

---

### 4.3. Sécurisation du Stockage d'Objets Supabase

Les pièces justificatives déposées par les citoyens (notamment les scans de cartes d'identité nationales CIN) étaient initialement enregistrées dans un compartiment de stockage (bucket) Supabase configuré en mode **public**. Toute personne en possession de l'URL directe d'un fichier pouvait y accéder librement sur Internet sans contrôle de droits.

#### Solution de Sécurisation
1. Le compartiment de stockage Supabase a été configuré en mode **privé**.
2. L'accès aux documents depuis le tableau de bord d'administration ou la page citoyenne s'effectue désormais via des **URLs signées temporaires (Presigned URLs)**.
3. Lors de la demande d'affichage d'une pièce jointe par un administrateur authentifié, le BFF génère une URL dotée d'une signature cryptographique à durée de vie limitée (5 minutes). Une fois ce délai expiré, la signature devient caduque et le fichier redevient totalement inaccessible, limitant les risques d'exposition accidentelle.

---

### 4.4. Gestion Server-side des Sessions et Authentification

La sécurité de l'accès aux pages et aux API repose sur un double mécanisme client-serveur :

* **Authentification sans état par cookie de session signé (BFF)** :
  Le fichier `lib/authSession.ts` implémente un système de jetons de session signés à l'aide d'une clé secrète stockée dans les variables d'environnement (`AUTH_SESSION_SECRET`). Le jeton est structuré de la manière suivante :
  $$\text{Session} = \text{Base64Url}(\text{Payload}) \,.\, \text{Base64Url}(\text{HMAC-SHA256}(\text{Payload}, \text{Secret}))$$
  Le cookie est défini avec les drapeaux de sécurité `httpOnly` (inaccessible par JavaScript côté client, protégeant contre les failles XSS), `secure` (transmis uniquement via HTTPS) et `sameSite=lax` (protection contre les attaques CSRF).
* **Prévention des attaques temporelles** :
  Lors de la validation de la signature du cookie de session, l'application utilise la méthode `crypto.timingSafeEqual` pour comparer la signature fournie et la signature calculée en temps constant, neutralisant ainsi les attaques par canal auxiliaire basées sur le temps (timing attacks).
* **Sécurisation des redirections (Open Redirect Prevention)** :
  La bibliothèque `lib/clientAuth.ts` implémente une fonction `isSafeAppPath()` qui vérifie que les redirections après authentification ciblent uniquement des chemins internes à l'application commençant par `/` et exclut tout protocole externe (ex: `http://`), bloquant les tentatives d'hameçonnage par redirection ouverte.

---

## 5. Perspectives d'Évolution de l'Architecture des Données

Afin de soutenir une montée en charge à l'échelle nationale (plusieurs millions de citoyens et des centaines d'administrations interconnectées), trois axes d'évolution de l'architecture des données sont préconisés.

### 5.1. Pipeline de Caching Redis

Afin de soulager le serveur de base de données MySQL Aiven des requêtes de lecture répétitives, un mécanisme de cache distribué Redis est planifié pour les routes les plus sollicitées :

```text
Requête de suivi (ex: CIT-2026-1024)
      |
      +---> 1. Vérification dans le cache Redis
      |           |
      |           +---> [Hit] Retourne immédiatement les données masquées (TTL 1h)
      |
      +---> 2. [Miss] Interrogation de Aiven MySQL
                  |
                  +---> Enregistre le résultat dans Redis (SET CIT-2026-1024)
                  +---> Retourne les données à l'utilisateur
```

Lorsqu'un administrateur met à jour le statut d'une réclamation, une opération d'invalidation (DEL) est envoyée à Redis pour garantir la cohérence immédiate des données lors de la prochaine consultation par le citoyen.

---

### 5.2. Pipeline d'Audit et d'Agrégation Décisionnelle (Cron / ETL)

Pour alimenter le tableau de bord d'administration et la section des statistiques publiques sans dégrader les performances transactionnelles de la base de données de production, le projet prévoit la mise en place d'une table d'agrégation quotidienne (`platform_analytics_daily`) mise à jour par une tâche planifiée nocturne (ETL).

[Insérer Figure 3 : Schéma du pipeline d'agrégation de données (MySQL Transactionnel -> Script ETL -> MySQL Décisionnel)]

La tâche d'agrégation exécute la requête SQL d'analyse suivante pour compiler les performances de traitement par ministère :

```sql
INSERT INTO platform_analytics_daily (
    report_date, 
    total_submitted, 
    total_resolved, 
    avg_resolution_hours,
    generated_at
)
SELECT 
    CURRENT_DATE() - INTERVAL 1 DAY,
    COUNT(id) AS total_submitted,
    SUM(CASE WHEN current_status = 'resolved' THEN 1 ELSE 0 END) AS total_resolved,
    AVG(TIMESTAMPDIFF(HOUR, submitted_at, resolved_at)) AS avg_resolution_hours,
    NOW()
FROM complaints
WHERE DATE(submitted_at) = CURRENT_DATE() - INTERVAL 1 DAY;
```

---

### 5.3. Intégration Future d'une Architecture Événementielle (Apache Kafka)

Pour assurer une scalabilité horizontale parfaite et découpler la soumission des plaintes des processus de notification, de journalisation d'audit et de synchronisation inter-ministérielle, l'intégration d'un bus de messages événementiel **Apache Kafka** est envisagée pour la phase finale du déploiement national.

Dans cette architecture cible, chaque action sur une plainte produit un événement structuré dans un topic Kafka, consommé de manière asynchrone par différents micro-services spécialisés :

```text
                      +-----------------------------+
                      |  Producteur : BFF / API     |
                      +--------------+--------------+
                                     |
                         Publie l'événement "complaint-submitted"
                                     v
                      +-----------------------------+
                      |    Topic Apache Kafka :     |
                      |     complaint-events        |
                      +--------------+--------------+
                                     |
        +----------------------------+----------------------------+
        |                            |                            |
        v                            v                            v
+-------+-------+            +-------+-------+            +-------+-------+
| Consommateur  |            | Consommateur  |            | Consommateur  |
| Notifications |            |  Indexation   |            |   Audit /     |
| (Email/SMS)   |            | (Search Engine|            | Surveillance  |
|               |            | Elasticsearch)|            |  (SecOps)     |
+---------------+            +---------------+            +---------------+
```

Cette architecture orientée événements (EDA) garantit qu'une indisponibilité du serveur de messagerie SMTP ou du moteur de recherche n'impacte pas le service de dépôt des plaintes pour les citoyens, offrant ainsi une tolérance aux pannes maximale.
