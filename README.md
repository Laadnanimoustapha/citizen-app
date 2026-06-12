# E-CITIZEN
**Live Demo:** [🖇](https://citizen-app-three.vercel.app/)
**Backend:**[🗄](https://dfifa-stage-backend.hf.space)
**huggingface speace:**[🤗](https://huggingface.co/spaces/dfifa/stage-backend)
### make sure to restart the speace in hugginge face

## diagramme
# E-Citizen Diagrammes UML

Ce document présente l'analyse de conception et d'architecture pour le projet E-Citizen. Il contient les trois diagrammes fondamentaux demandés : le diagramme de cas d'utilisation (Use Case), le diagramme de classe (Class Diagram) et les diagrammes de séquence (Sequence Diagrams).

---

## 1. Diagramme de Cas d'Utilisation (Use Case Diagram)

Ce diagramme définit les rôles des utilisateurs (acteurs) et les fonctionnalités (cas d'utilisation) offertes par le système E-Citizen.

```mermaid
flowchart LR
    %% Actors
    subgraph Acteurs
        Citoyen["Citoyen"]
        Agent["Agent / Modérateur"]
        Admin["Administrateur"]
    end

    %% Inheritances
    Admin --> Agent

    %% Use Cases
    subgraph "Système E-Citizen"
        UC1("(S'inscrire / S'authentifier)")
        UC2("(Déposer une réclamation)")
        UC3("(Suivre une réclamation)")
        
        UC4("(Consulter la liste des réclamations)")
        UC5("(Rechercher et filtrer les réclamations)")
        UC6("(Modifier le statut d'une réclamation)")
        
        UC7("(Consulter le tableau de bord / Statistiques)")
        UC8("(Uploader le PDF de résolution)")
    end

    %% Relations
    Citoyen --> UC1
    Citoyen --> UC2
    Citoyen --> UC3

    Agent --> UC4
    Agent --> UC5
    Agent --> UC6

    Admin --> UC7
    Admin --> UC8
```

### Description des Cas d'Utilisation

* **Citoyen** :
  * **S'inscrire / S'authentifier** : Création de compte classique, vérification par OTP ou authentification via Google OAuth.
  * **Déposer une réclamation** : Soumission d'un formulaire contenant des informations personnelles (nom complet, CIN, téléphone, e-mail), le type de réclamation, une description et des pièces jointes (fichiers ou PDF généré).
  * **Suivre une réclamation** : Consultation de l'état d'avancement d'un dossier via son numéro de référence (ex: CIT-2026-XXXX).

* **Agent / Modérateur** :
  * **Consulter la liste des réclamations** : Visualisation globale des réclamations soumises par les citoyens.
  * **Rechercher et filtrer** : Filtrage par statut, par sujet ou recherche textuelle sur le nom du citoyen, le numéro de référence ou le CIN.
  * **Modifier le statut** : Changement d'état (soumis, en cours de révision, résolu) avec possibilité d'ajouter des notes administratives.

* **Administrateur** :
  * Hérite de toutes les permissions de l'Agent.
  * **Consulter le tableau de bord** : Accès aux métriques globales (total de réclamations, taux de résolution, temps moyen de traitement).
  * **Uploader le PDF de résolution** : Ajout d'un document officiel de clôture pour le dossier d'un citoyen.

---

## 2. Diagramme de Classe (Class Diagram)

Ce diagramme représente la structure statique des entités de données du système E-Citizen et leurs relations, basé sur la modélisation physique en base de données.

```mermaid
classDiagram
    class User {
        +int id
        +string fullName
        +string email
        +string passwordHash
        +string role
        +boolean isActive
        +datetime lastLoginAt
        +datetime createdAt
        +login(email, password)
        +updateStatus(complaintId, status)
    }

    class Citizen {
        +int id
        +string fullName
        +string cin
        +string phone
        +string email
        +datetime createdAt
    }

    class ComplaintType {
        +int id
        +string labelFr
        +string labelAr
        +string slug
        +int sortOrder
    }

    class Complaint {
        +int id
        +string referenceNumber
        +int citizenId
        +int complaintTypeId
        +string description
        +string status
        +boolean consentGiven
        +int assignedAgentId
        +string adminNote
        +string resolutionDetails
        +string signatory
        +datetime submittedAt
        +datetime resolvedAt
        +datetime updatedAt
        +submit()
        +track(referenceNumber)
    }

    class ComplaintAttachment {
        +int id
        +int complaintId
        +string originalFilename
        +string storageUrl
        +int fileSizeBytes
        +string mimeType
        +datetime uploadedAt
    }

    class ComplaintStatusHistory {
        +int id
        +int complaintId
        +string oldStatus
        +string newStatus
        +int changedByUserId
        +string note
        +datetime changedAt
    }

    class PlatformAnalyticsDaily {
        +int id
        +date reportDate
        +int totalSubmitted
        +int totalResolved
        +int totalInReview
        +decimal avgResolutionHours
        +int activeSubscribers
        +datetime generatedAt
    }

    Citizen "1" --> "*" Complaint : "dépose"
    ComplaintType "1" --> "*" Complaint : "catégorise"
    Complaint "1" --> "*" ComplaintAttachment : "contient"
    Complaint "1" --> "*" ComplaintStatusHistory : "historise"
    User "0..1" --> "*" Complaint : "gère"
    User "0..1" --> "*" ComplaintStatusHistory : "modifie"
```

### Description des Classes et Relations

* **Citizen (Citoyen)** : Représente la personne physique qui formule les réclamations. Ses coordonnées sont stockées de façon normalisée pour éviter la redondance de données. Un citoyen peut soumettre plusieurs réclamations.
* **Complaint (Réclamation)** : Entité centrale du système. Contient les détails du dossier, le statut courant (soumis, en cours, résolu) et des clés étrangères vers le citoyen, la catégorie et l'agent assigné.
* **ComplaintType (Type de Réclamation)** : Table de correspondance pour classifier les réclamations (ex: transport, urbanisme, eau, santé).
* **ComplaintAttachment (Pièce Jointe)** : Gère les métadonnées des fichiers associés à une réclamation (URL de stockage, type MIME, taille du fichier).
* **ComplaintStatusHistory (Historique de Statut)** : Journal d'audit permettant de suivre le cycle de vie de chaque réclamation et de savoir quel utilisateur a modifié le statut.
* **User (Utilisateur Staff)** : Représente les agents de modération et administrateurs accédant au panneau d'administration.

---

## 3. Diagramme de Séquence (Sequence Diagram)

Ce diagramme présente l'aspect dynamique du système à travers deux processus métiers critiques.

### A. Dépôt d'une Réclamation par le Citoyen

Ce diagramme illustre le flux complet lors de la soumission d'une nouvelle réclamation.

```mermaid
sequenceDiagram
    autonumber
    actor Citizen as Citoyen
    participant UI as Interface Utilisateur (Next.js)
    participant API as Backend API (FastAPI)
    participant DB as Base de Données (MySQL)
    participant Storage as Stockage Fichiers (Supabase)

    Citizen->>UI: Remplir le formulaire et valider
    UI->>API: POST /complaints/submit (fullName, cin, email, files...)
    activate API
    
    API->>DB: Rechercher citoyen existant par CIN ou Email
    alt Citoyen non enregistré
        API->>DB: INSERT INTO citizens (full_name, cin, phone, email)
        DB-->>API: citizen_id
    else Citoyen existant
        DB-->>API: citizen_id
    end
    
    API->>DB: Rechercher type de réclamation par slug
    DB-->>API: complaint_type_id
    
    API->>API: Générer un numéro de référence unique (ex: CIT-2026-XXXX)
    
    API->>DB: INSERT INTO complaints (ref, citizen_id, type_id, description, status="submitted")
    DB-->>API: complaint_id
    
    loop Pour chaque fichier joint (encodage Base64)
        API->>Storage: Envoyer le fichier
        Storage-->>API: URL publique (storage_url)
        API->>DB: INSERT INTO complaint_attachments (complaint_id, filename, storage_url, size, mime)
    end

    API->>API: Invalider le cache Redis associé (complaint:{ref}, admin:stats)
    API-->>UI: Réponse HTTP 200 OK (reference_number)
    deactivate API
    
    UI-->>Citizen: Afficher l'écran de confirmation et le numéro de suivi
```

### B. Traitement et Résolution de la Réclamation par l'Administrateur

Ce diagramme illustre la modification du statut d'une réclamation et son affectation à l'état résolu par un membre de l'administration.

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Administrateur
    participant UI as Tableau de Bord Admin (Next.js)
    participant API as Backend API (FastAPI)
    participant DB as Base de Données (MySQL)

    Admin->>UI: Sélectionner une réclamation et cliquer sur "Résoudre"
    UI->>API: PUT /admin/complaints/{id}/status (status="resolved", resolution_details, signatory) <br/> avec X-Admin-Token
    activate API
    
    API->>API: Valider le jeton administratif (X-Admin-Token)
    
    API->>DB: Vérifier l'existence de la réclamation (id)
    DB-->>API: complaint existant
    
    API->>DB: UPDATE complaints SET status="resolved", resolution_details=..., signatory=... WHERE id={id}
    DB-->>API: confirmation de modification
    
    API->>API: Invalider le cache Redis global (admin:stats) et local (complaint:{ref})
    
    API-->>UI: Réponse HTTP 200 OK (statut mis à jour)
    deactivate API
    
    UI-->>Admin: Confirmer le succès et rafraîchir l'affichage du tableau
```

