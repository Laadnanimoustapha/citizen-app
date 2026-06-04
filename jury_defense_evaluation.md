# Rapport d'Evaluation du Jury de PFE — E-Citizen Portal
**Rapport de simulation de soutenance de Projet de Fin d'Etudes (PFE)**
**Role du Jury :** Software Architect, Data Engineer, Cybersecurity Expert, Database Architect, Professeur-Rapporteur

---

## 1. Synthese des Evaluations par Membre du Jury

### 1.1 Le Professeur (President du Jury / Garant Academique)
*   **Observations :** Le projet montre un effort d'integration technique reel et adresse un besoin citoyen pertinent. Cependant, sur le plan academique, le travail souffre d'un manque flagrant de rigueur methodologique. L'absence de suite de tests unitaires (0% de couverture de code) et l'inclusion d'un module d'IA (REMAKA) sans validation quantitative (courbes de convergence, perplexite, split train/test) s'apparentent a de la "sur-ingenierie illustrative" non scientifique.
*   **Note de Section :** 10 / 20

### 1.2 L'Architecte Logiciel (Software Architect)
*   **Observations :** L'adoption du patron de conception Backend-For-Frontend (BFF) avec Next.js est correcte. Cependant, la repartition des responsabilites (BFF qui genere les PDF et les references tandis que FastAPI stocke) est maladroite. Plus grave, le flux de soumission synchrone en cascade double-hop (Next.js -> FastAPI -> Redis -> MySQL -> Supabase -> SMTP) est une erreur d'architecture majeure qui echouera en production a cause des limites de temps d'execution (Timeouts) des plateformes serverless comme Vercel.
*   **Note de Section :** 09 / 20

### 1.3 L'Ingenieur de Donnees (Data Engineer)
*   **Observations :** Le pipeline d'ingestion de base fonctionne, mais il n'y a pas d'ingenierie de donnees avancee. L'absence de pipeline d'aggregation analytique (les statistiques de l'administrateur sont recalculees dynamiquement sur la base operationnelle), le manque d'utilisation du cache Redis pour soulager les requetes lourdes, et la bifurcation totale entre le schema logique documente (9 tables) et le schema physique reellement installe en production (3 tables) devront etre sanctionnes lors de la soutenance.
*   **Note de Section :** 08 / 20

### 1.4 L'Expert en Cybersecurite (Cybersecurity Expert)
*   **Observations :** Le niveau de securite actuel de la plateforme est inacceptable pour un systeme etatique gerant des donnees citoyennes sensibles. La faille IDOR/BOLA sur la route de suivi permet a quiconque d'aspirer la base de donnees grace a des references courtes et predictibles (`CIT-2026-XXXX`). Le stockage en clair des donnees a caractere personnel (PII) enfreint directement la Loi 09-08 (CNDP), et le bucket de pieces jointes public ainsi que le generateur de mots de passe base sur Pickle constituent des vecteurs de compromission critiques.
*   **Note de Section :** 06 / 20

### 1.5 L'Architecte de Base de Donnees (Database Architect)
*   **Observations :** La structure physique de la base de donnees MySQL Aiven reflete une conception de niveau debutant. Stocker toutes les informations personnelles du citoyen (Nom, CIN, Telephone, E-mail) de maniere repetee a chaque reclamation dans la table `complaints` viole la premiere et la deuxieme forme normale (1NF/2NF), creant des anomalies de mise a jour et des risques d'orphelinage de donnees. Les index requis pour les requetes de recherche de l'administrateur sont absents.
*   **Note de Section :** 07 / 20

---

## 2. Liste Exhaustive des Anomalies Militant Contre l'Obtention d'une Bonne Note

### 2.1 Anomalie N°1 : Faille IDOR/BOLA sur le Suivi de Plainte
*   **Gravite :** Haute / Critique
*   **Pourquoi cela pose probleme :** L'endpoint `/complaints/track/{ref}` permet a n'importe quel visiteur anonyme de consulter les details d'une reclamation (Nom, E-mail, description detaillee contenant des informations personnelles). L'entropie des references est de seulement 9 000 possibilites, rendant le scrapping automatisable par un simple script.
*   **Remediation :** Exiger une authentification citoyenne et verifier en base de donnees que l'e-mail du proprietaire de la plainte correspond exactement a l'e-mail de la session utilisateur.

### 2.2 Anomalie N°2 : Bifurcation et Ecart de Schema de Base de Donnees
*   **Gravite :** Haute
*   **Pourquoi cela pose probleme :** Le document de conception (`docs/database_design.md`) decrit un modele relationnel normalise comprenant 9 tables distinctes (avec gestion de Ministeres, historiques de status, categories, etc.), tandis que la base de donnees en production ne contient en realite que 3 tables (`users`, `complaints`, `complaint_attachments`). Cet ecart montre que la documentation technique a ete redigee sans correspondance avec le code produit, ce qui sera interprete par le jury comme un manque d'honnetete technique.
*   **Remediation :** Aligner le script SQL d'initialisation du schema physique avec le modele normalise decrit dans la documentation technique du PFE.

### 2.3 Anomalie N°3 : Generation de Mots de Passe par IA Predictive avec Faille Pickle
*   **Gravite :** Haute
*   **Pourquoi cela pose probleme :**
    1. L'utilisation d'un modele Keras LSTM pour generer des mots de passe introduit une previsibilite statistique liee a la structure lexicale des mots utilises pour l'apprentissage, ce qui reduit l'entropie theorique et rend les mots de passe vulnerables aux attaques.
    2. L'usage de `pickle.load` pour charger les dictionnaires expose le serveur web FastAPI a une execution de code arbitraire a distance en cas d'alteration des artefacts.
*   **Remediation :** Retirer le modele predictif LSTM du processus de generation de production. Utiliser la bibliotheque cryptographique standard de Python `secrets` pour generer des chaines aleatoires de haute entropie de maniere instantanee.

### 2.4 Anomalie N°4 : Concatenation Synchrone des Services Cloud (Risque de Timeout)
*   **Gravite :** Moyenne
*   **Pourquoi cela pose probleme :** Le processus Next.js execute sequentiellement et de maniere synchrone l'ensemble de la chaine d'actions (generation de PDF, appel HTTP FastAPI, ecriture SQL, upload de fichiers Supabase en Base64, expedition de mail SMTP). Si l'un de ces services tiers ralentit, l'appel depasse le delai maximum autorise par Vercel (10s), provoquant une coupure et un echec de traitement utilisateur.
*   **Remediation :** Implementer une architecture asynchrone : repondre directement `202 Accepted` au client apres l'ecriture SQL rapide de la plainte, puis deleguer la generation de PDF, le televersement Supabase et l'envoi de mail a un processus d'arriere-plan (Background Tasks).

### 2.5 Anomalie N°5 : Stockage de Binaires en Base64
*   **Gravite :** Moyenne
*   **Pourquoi cela pose probleme :** Le transport des justificatifs citoyens se fait en codant les binaires en Base64 dans les payloads JSON. Cela augmente la taille brute des requetes de 33%, devaluant les performances reseau et risquant de saturer la limite de requete HTTP (4.5 Mo de Vercel).
*   **Remediation :** Generer des URL signees temporaires (Presigned URLs) cote client pour telecharger les fichiers directement vers Supabase Storage, sans les faire transiter par les serveurs d'API.

### 2.6 Anomalie N°6 : Absence de Suite de Validation Logicielle (Tests QA)
*   **Gravite :** Moyenne
*   **Pourquoi cela pose probleme :** Le projet ne contient aucun test automatise (unitaire ou d'integration) et n'a pas d'indicateur de couverture de code (0%). Le jury considerera l'application comme un prototype fragile incapable d'etre deploye dans un cadre industriel ou gouvernemental.
*   **Remediation :** Installer Jest (frontend) et Pytest (backend) pour valider au moins les algorithmes clefs (verification HMAC, cryptographie des tokens de validation et validation de formulaires).

### 2.7 Anomalie N°7 : Non-Conformite CNDP / Loi 09-08 (PII en clair & Storage Public)
*   **Gravite :** Haute
*   **Pourquoi cela pose probleme :** Les donnees personnelles des citoyens (CIN, Telephone, e-mail) sont stockees en texte clair dans MySQL, et les documents justificatifs sensibles sont stockes dans un bucket de stockage public sans restriction d'acces logicielle.
*   **Remediation :** Configurer le bucket Supabase en mode Prive. Chiffrer au niveau applicatif les colonnes d'identite critiques dans la base de donnees.

---

## 3. Evaluation Globale de la Soutenance

*   **Note Globale Estimee :** **08 / 20** (Si le projet est presente en l'etat actuel avec les failles de securite critiques et la desynchronisation de la base de donnees).
*   **Probabilite de reussite (Passing Probability) :** **45%** (Risque eleve d'ajournement ou de demande de correction majeure apres soutenance a cause de la faille de securite IDOR/BOLA et de la non-conformite legale CNDP).

---

## 4. Questions Probables du Jury lors de la Soutenance

### 4.1 Questions de l'Architecte Logiciel
1. "Votre flux de depot de plainte implique Next.js, FastAPI, MySQL, Redis, Supabase et Gmail de maniere totalement synchrone. Que se passe-t-il si le service d'envoi d'e-mail ou Supabase est indisponible ? La transaction SQL est-elle annulee, ou l'utilisateur se retrouve-t-il avec une plainte enregistree sans pieces jointes ?"
2. "Pourquoi avoir delegue la generation de PDF et le numero de reference a Next.js (qui est cense gerer la presentation) au lieu de centraliser toute la logique d'affaires dans le backend FastAPI ?"

### 4.2 Questions du Data Engineer
1. "Dans votre architecture administrative, vous affichez des graphiques de statistiques. Comment ces donnees sont-elles calculees ? Faites-vous des aggregations SQL a chaque chargement de page sur la table operationnelle, et quel est l'impact en termes de performance si la table contient 500 000 reclamations ?"
2. "Vous parlez d'Apache Kafka dans vos documentations. Pouvez-vous nous expliquer concretement comment Kafka est configure et pourquoi vous l'avez choisi plutot qu'une solution de file d'attente legere comme Celery avec Redis ?"

### 4.3 Questions de l'Expert en Securite
1. "J'ai saisi une reference de plainte au hasard dans votre outil de suivi et j'ai pu voir le nom d'un citoyen et sa description de plainte sans me connecter. Comment justifiez-vous cette faille d'autorisation (IDOR) sur un portail gouvernemental ?"
2. "Votre application charge des modeles de mots de passe en utilisant la fonction `pickle.load()`. Savez-vous quel risque de securite majeur vous introduisez sur le serveur web en procedant ainsi ?"

### 4.4 Questions du Database Architect
1. "Votre table `complaints` contient les champs `full_name`, `cin`, `phone` et `email`. Si un citoyen depose cinq plaintes, ces donnees sont dupliquees cinq fois. Quelle forme normale violez-vous ici, et comment corrigeriez-vous cette denormalisation ?"
2. "Quels index avez-vous mis en place sur la table `complaints` pour accelerer les requetes de recherche multicriteres de l'administrateur ?"

### 4.5 Questions du Professeur
1. "Comment avez-vous evalue la qualite et l'exactitude de votre modele de deep learning REMAKA ? Ou sont vos courbes d'apprentissage (loss) et de validation ?"
2. "Quel est le taux de couverture de vos tests unitaires applicatifs ?"

---

## 5. Recommandations Finales Avant Soumission du Rapport

1.  **Corriger l'IDOR / BOLA en Priorite :**
    C'est la faille la plus facile a demontrer lors de la soutenance. Vous devez modifier le code de la route de suivi de Next.js pour exiger une session authentifiee et verifier que l'e-mail de la session correspond a celui de la plainte.
2.  **Harmoniser la Documentation et le Code :**
    Soit vous mettez a jour votre base de donnees physique pour y inclure les 9 tables normalisees de votre conception, soit vous simplifiez le schema documente dans votre rapport pour qu'il corresponde aux 3 tables existantes. Presenter un ecart de conception est eliminatoire.
3.  **Supprimer le Pickle du Code de Production :**
    Modifiez le script `SGP.py` pour remplacer la generation LSTM par un appel direct au module de generation standard securise `secrets`. Vous pourrez ainsi repondre au jury que vous utilisez un CSPRNG standard de l'industrie (recommandation NIST).
4.  **Basculer le Stockage en Mode Prive :**
    Passez le bucket Supabase de public a prive et integrez le SDK Supabase dans FastAPI pour generer des URL de telechargement temporaires (presigned URLs) destinees uniquement aux utilisateurs autorises.
5.  **Ajouter un Plan de Test et un Pipeline CI/CD Minimal :**
    Documentez un plan de test fonctionnel et decrivez dans votre rapport comment les tests unitaires Jest/Pytest sont integres dans le workflow GitHub Actions pour securiser les deploiements.
