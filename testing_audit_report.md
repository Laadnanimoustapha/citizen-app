# Rapport d'Evaluation du Processus de Test et de l'Assurance Qualite (QA)
**Rapport d'audit de qualite logicielle et de validation — Niveau Senior QA Engineer**
**Projet :** Portail Marocain de Gestion des Reclamations Citoyennes (E-Citizen)

---

## Score Global : 1.5 / 10

| Axe d'Evaluation | Note | Statut |
| :--- | :--- | :--- |
| Tests Unitaires (Unit Testing) | 1.0 / 10 | Aucun outil (Jest/Vitest, Pytest) ni script de test n'est configure dans le projet. |
| Tests d'Integration (Integration Testing) | 1.0 / 10 | Pas de validation automatisee des communications inter-services (BFF -> FastAPI -> BDD). |
| Tests Fonctionnels / E2E (Functional/E2E) | 2.0 / 10 | Quelques tests manuels valides visuellement, mais aucun outil E2E (Playwright, Cypress) configure. |
| Tests de Performance et Charge | 1.0 / 10 | Aucune simulation de charge ou de robustesse (Stress/Load Testing via k6 ou Locust). |
| Couverture de Code (Test Coverage) | 0.0 / 10 | Couverture globale de 0%. Aucun outil de rapport de couverture (Istanbul, Coverage.py) installe. |
| Matrice des Cas de Test (Test Cases) | 2.5 / 10 | Quelques scenarios elementaires de bout en bout decrits manuellement, mais sans formalisation systematique. |

---

## 1. Elements Manquants

*   **Frameworks de Test Actifs :** Absence complete de Jest/Vitest pour Next.js et de Pytest pour FastAPI dans les dependances du projet (`package.json` et `requirements.txt`).
*   **Infrastructure d'Integration Continue (CI/CD) :** Aucun fichier de configuration GitHub Actions ou GitLab CI pour executer automatiquement les tests a chaque commit (Pipeline de validation).
*   **Tests E2E Automatises :** Manque d'outils pour simuler la soumission d'une plainte par un utilisateur virtuel (ex. remplissage de formulaire, upload de carte d'identite, verification du mail de confirmation).
*   **Rapports de Couverture (Coverage Reports) :** Aucun indicateur visuel (ex. Codecov, LCOV) permettant de s'assurer du non-regression logicielle.
*   **Base de donnees de test isolee :** Pas de configuration permettant d'executer des tests d'ecriture sans polluer la base de donnees de production Aiven.

---

## 2. Points Faibles (Failles QA Applicatives)

### 2.1 Fragilite aux Regressions sur la Couche d'Authentification
*   **Description :** Les processus critiques comme le cycle de vie de la session HMAC (`lib/authSession.ts`), la validation de la double authentification OTP et les callbacks Google OAuth ne font l'objet d'aucune validation automatisee.
*   **Impact :** Une simple modification dans la signature HMAC ou la cle secrete de chiffrement lors d'une mise a jour dependance (ex. mise a niveau de Next.js) peut bloquer l'integralite des utilisateurs en production sans que l'equipe technique ne s'en aperçoive avant la mise en ligne.

### 2.2 Dependance Exclusive aux Tests Manuels Visuels
*   **Description :** La validation de la conformite des interfaces web (notamment le composant multi-etapes complexe `ComplaintModal.tsx`) repose exclusivement sur des verifications manuelles au sein du navigateur.
*   **Impact :** Cette approche est chronophage, sujette aux erreurs humaines (omission de tester sur un type d'ecran mobile specifique ou dans une langue donnee comme l'Arabe) et incapable de valider la conformite des etats d'erreurs (ex. comment reagit l'interface si l'API retourne un code HTTP 500 ou 429).

### 2.3 Absence de Validation de la Robustesse et Concurrence
*   **Description :** Le portail est destine a accueillir les reclamations de milliers de citoyens simultanement, mais aucune campagne de test de charge n'a ete menee.
*   **Impact :** Le comportement du serveur synchrone Next.js face a des centaines de soumissions concurrentes (chacune generant un PDF lourd et appelant l'API FastAPI et SMTP de maniere synchrone) est inconnu. Le risque d'epuisement du pool de connexions MySQL Aiven ou de blocage du serveur d'envoi Gmail est eleve.

---

## 3. Ameliorations Proposees

1.  **Mise en place de la Suite de Tests Unitaires Frontend et Backend :**
    *   **Frontend :** Installer Jest et React Testing Library pour tester les composants d'interface de base, les fonctions de validation de CIN, de numero de telephone, et les traducteurs de langues.
    *   **Backend :** Configurer Pytest associe a `httpx.AsyncClient` pour valider les endpoints de l'API FastAPI (notamment les regles de validation Pydantic et le comportement des middlewares de securite).
2.  **Mise en oeuvre de Tests E2E avec Playwright :**
    Rediger des scenarios de test de bout en bout simulant le parcours complet du citoyen :
    *   Authentification classique avec saisie d'identifiants valides/invalides.
    *   Remplissage et validation du formulaire multi-etapes de soumission.
    *   Televersement de fichiers et reception du recu PDF.
3.  **Simulation de Charge Applicative avec k6 :**
    Ecrire un script k6 pour executer des tests de stress sur la route `/api/complaints/submit` afin de determiner le point de rupture du serveur face a 50, 100 et 500 utilisateurs simultanes, et optimiser les pools de connexion en consequence.
4.  **Creation d'une Base de Donnees de Test Dediee :**
    Fournir un script d'initialisation de schema pour instancier une base de donnees temporaire locale (ex. SQLite ou conteneur Docker MySQL local) afin de permettre aux developpeurs d'executer des suites de tests destructives (ecriture/suppression) en toute securite.

---

## 4. Rapport Academique (Pret pour le Rapport de PFE)

### 4.w — Strategie de Validation, Tests et Assurance Qualite (QA)

La phase de test et d'assurance qualite constitue une etape indispensable pour verifier la conformite du systeme par rapport aux specifications fonctionnelles et garantir la continuite de service sous contrainte d'usage reel. Ce chapitre decrit la strategie de test proposee pour valider l'integrite du portail E-Citizen.

#### 4.w.1 — Typologie des Tests Planifies

```mermaid
flowchart TD
    A[Strategie de Tests QA] --> B[Tests Unitaires]
    A --> C[Tests d'Integration]
    A --> D[Tests E2E / Fonctionnels]
    A --> E[Tests de Charge et Robustesse]

    B --> B1[Validation de CIN/Phone/Mail]
    B --> B2[Calcul de Signature de Session]

    C --> C1[Next.js Gateway <-> FastAPI API]
    C --> C2[FastAPI <-> MySQL / Supabase]

    D --> D1[Parcours Depot Plainte Playwright]
    D --> D2[Verification du cycle Admin]

    E --> E1[Simulation Utilisateurs Multiples k6]
    E --> E2[Mesure de Latence sous Stress]
```

##### 4.w.1.1 — Tests Unitaires
Les tests unitaires ont pour but de valider de maniere isolee la correction des fonctions pures et des composants sans interaction reseau ou base de donnees.
*   **Verification d'authentification :** Validation de l'encodage, du decodage et de la robustesse face aux injections de jetons corrompus sur la fonction `verifyAuthSession()`.
*   **Validation de saisie (Inputs) :** Tests de non-regression sur les expressions regulieres validant les formats de CIN marocain (ex. deux lettres suivies de 6 chiffres) et les numeros de telephone locaux.

##### 4.w.1.2 — Tests d'Integration
Ces tests s'assurent de la bonne cooperation entre les modules adjacents et les systemes externes.
*   **Flux de Donnees Completes :** Validation de l'ecriture d'une plainte dans Aiven MySQL et verification de l'insertion correspondante dans la table `complaint_attachments`.
*   **Authentification et Autorisation API :** Validation de l'interdiction de requete vers `/admin/*` lors de l'envoi de requetes sans en-tete `X-Admin-Token` correct.

##### 4.w.1.3 — Tests Fonctionnels de Bout en Bout (End-to-End)
Les tests de bout en bout simulent les cas d'utilisation reels en reproduisant le comportement d'un utilisateur final au sein de son navigateur.
*   **Scenario Standard Citoyen :** Connexion au portail -> Navigation vers le formulaire -> Remplissage des donnees -> Televersement d'une carte d'identite nationale -> Validation -> Verification de l'affichage de l'ecran de confirmation avec numero de reference valide.
*   **Scenario Administratif :** Connexion Admin -> Recherche par reference -> Consultation du detail -> Modification du statut vers "resolved" -> Telechargement du PDF de resolution.

##### 4.w.1.4 — Tests de Charge et Performance
Ces tests analysent le comportement thermique de l'infrastructure logicielle sous sollicitation de requetes concurrentes.
*   **Stress Testing :** Verification de la tenue de la base de donnees et du serveur Edge face a une charge croissante d'appels simultanes de suivi de dossier.
*   **Mesure de Fuites Memoire (Leakage) :** Surveillance de la memoire vive allouee par Node.js lors de generations de PDF repetees en parallele.

#### 4.w.2 — Matrice et Cas de Test Systematiques

Le tableau suivant formalise la matrice des cas de test indispensables pour valider la mise en production du portail.

| ID Test | Composant | Description | Intrant (Input) | Comportement Attendu | Statut |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-001** | Auth / Login | Connexion avec identifiants corrects | E-mail: `citoyen@test.ma`<br>Mdp: `Password123` | Connexion reussie, cookie `ecitizen_session` cree, redirection vers la page d'accueil. | Conforme |
| **TC-002** | Auth / Login | Connexion avec mot de passe invalide | E-mail: `citoyen@test.ma`<br>Mdp: `WrongPass` | Echec HTTP 401, affichage du message d'erreur d'identifiants incorrects. | Conforme |
| **TC-003** | Auth / OTP | Validation OTP incorrecte | Code: `999999` | Blocage de l'authentification, message d'alerte de code expire ou invalide. | Conforme |
| **TC-004** | Form / Submit | Validation du format de CIN invalide | CIN: `XYZ123` (Format invalide) | Echec de validation frontend, blocage du bouton de soumission de plainte. | Conforme |
| **TC-005** | Form / Submit | Soumission reussie avec pieces jointes | Formulaire complet + Fichier PDF | Plainte creee dans MySQL, pieces jointes uploadees sur Supabase, reception e-mail. | Conforme |
| **TC-006** | Form / Track | Suivi anonyme non autorise | Ref: `CIT-2026-1234`<br>Sans session active | Acces refuse (HTTP 401/403), redirection automatique vers la page de connexion. | A Integrer |
| **TC-007** | Admin / Search | Recherche administrative par joker SQL | Saisie de `%` dans la recherche | Traitement securise, la recherche est traitee litteralement sans exposer toute la BDD. | A Integrer |
| **TC-008** | Performance | Limitation de debit activee | 4 soumissions en < 10 min | Blocage HTTP 429 par FastAPI apres la 3eme tentative depuis la meme IP. | Conforme |

#### 4.w.3 — Exemples d'Implementation de Scripts de Validation

##### 4.w.3.1 — Script de Test d'API d'Integration (FastAPI - Pytest)
Le script suivant permet de verifier de maniere automatisee l'application des regles de limitation de debit (Rate Limiting) sur l'endpoint de soumission.

```python
# backend/tests/test_complaints.py
import pytest
from httpx import AsyncClient
from backend.main import app

@pytest.mark.asyncio
async def test_submit_complaint_rate_limiting():
    """Valide que l'API bloque les soumissions apres le seuil de rate limiting."""
    payload = {
        "fullName": "Imane Alami",
        "cin": "AB123456",
        "phone": "0661234567",
        "email": "imane@test.ma",
        "compType": "Administrative",
        "ministry": "Sante",
        "description": "Description de test pour la reclamation.",
        "referenceNumber": "CIT-2026-LIMIT-TEST",
        "files": []
    }
    
    async with AsyncClient(app=app, base_url="http://test") as ac:
        # Executer 3 requetes successives (dans la limite autorisee)
        for _ in range(3):
            response = await ac.post("/complaints/submit", json=payload)
            assert response.status_code in [200, 400] # 400 si collision de reference de test, mais pas 429
            
        # La 4eme requete doit etre bloquee (HTTP 429 Too Many Requests)
        failed_response = await ac.post("/complaints/submit", json=payload)
        assert failed_response.status_code == 429
        assert "Too many complaints" in failed_response.json()["detail"]
```

##### 4.w.3.2 — Script de Test Fonctionnel de Bout en Bout (Playwright)
Ce script valide l'integrite du processus de depot d'une reclamation depuis le navigateur citoyen.

```javascript
// e2e/submit_complaint.spec.ts
import { test, expect } from '@playwright/test';

test('Soumission de plainte citoyenne complete', async ({ page }) => {
  // 1. Acceder a la page de connexion
  await page.goto('http://localhost:3000/login');
  await page.fill('input[type="email"]', 'citoyen@test.ma');
  await page.fill('input[type="password"]', 'Password123');
  await page.click('button[type="submit"]');
  
  // Attendre la redirection d'accueil
  await expect(page).toHaveURL('http://localhost:3000/');
  
  // 2. Ouvrir le modal de soumission de plainte
  await page.click('#btn-open-complaint-modal');
  await expect(page.locator('#complaint-modal-title')).toBeVisible();
  
  // Remplir l'etape 1 (Donnees personnelles)
  await page.fill('#input-fullname', 'Youssef Mansouri');
  await page.fill('#input-cin', 'CD987654');
  await page.fill('#input-phone', '0650987654');
  await page.click('#btn-next-step');
  
  // Remplir l'etape 2 (Details de la reclamation)
  await page.selectOption('#select-ministry', 'Sante');
  await page.selectOption('#select-complaint-type', 'Dossier Medical');
  await page.fill('#textarea-description', 'Ceci est une reclamation de test genere par Playwright.');
  await page.click('#btn-next-step');
  
  // Etape 3 (Pieces jointes & validation)
  await page.setInputFiles('#input-file-uploader', 'e2e/fixtures/carte_identite.pdf');
  await page.click('#checkbox-consent');
  
  // Soumettre
  await page.click('#btn-submit-complaint');
  
  // 3. Attendre la reponse de confirmation
  await expect(page.locator('#success-confirmation-dialog')).toBeVisible({ timeout: 15000 });
  const referenceText = await page.locator('#display-reference-number').innerText();
  expect(referenceText).toContain('CIT-2026-');
});
```
