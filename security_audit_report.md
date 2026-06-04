# Rapport d'Evaluation de Securite — Portail E-Citizen
**Rapport d'audit de securite et conformite — Niveau Senior Security Architect**
**Projet :** Portail Marocain de Gestion des Reclamations Citoyennes (E-Citizen)

---

## Score Global : 5.5 / 10

| Axe d'Evaluation | Note | Statut |
| :--- | :--- | :--- |
| Authentification (AuthN) | 7.5 / 10 | Solide dans l'ensemble (Bcrypt, sessions signees HMAC, OTP securise), mais affaibli par le generateur de mots de passe. |
| Autorisation (AuthZ) | 3.0 / 10 | Vulnerabilite majeure de type IDOR/BOLA sur le suivi des requetes. Acces administratif bien securise par jeton. |
| Protection des Mots de Passe | 5.0 / 10 | Hachage Bcrypt conforme aux standards, mais generateur d'IA non securise (CSPRNG absent) et risques lies au chargement Pickle. |
| Securite des API | 6.0 / 10 | Communication inter-serveurs securisee et limitation de debit sur la soumission, mais pas de limitation sur l'authentification ni le suivi. |
| Protection des Donnees (PII) | 3.5 / 10 | Stockage en clair des donnees personnelles (CIN, Telephone, E-mail) et pieces jointes televersees dans un bucket public. |
| Vulnerabilites Communes | 6.5 / 10 | Protection contre les injections SQL grace aux requetes parametrees, mais vulnerabilite d'injection LIKE et risques de deserialisation. |
| Conformite RGPD / Loi 09-08 | 3.5 / 10 | Absence de chiffrement des donnees a caractere personnel a l'etat brut et de politique de retention/suppression. |

---

## 1. Elements Manquants

*   **Controle d'acces base sur l'appartenance (Ownership Check) :** Manque d'une verification stricte croisant l'e-mail de la session utilisateur avec l'e-mail lie a la reclamation demandee lors du suivi.
*   **Chiffrement au repos (Encryption at Rest) :** Aucune fonction de chiffrement symetrique (AES-256) appliquee en base de donnees pour les colonnes sensibles (CIN, numero de telephone, e-mail).
*   **Gestion securisee des pieces jointes :** Absence d'un bucket prive Supabase Storage couple a la generation d'URL signees temporaires (presigned URLs) pour le telechargement des documents de preuve.
*   **Limitation de debit (Rate Limiting) sur les endpoints d'authentification et de suivi :** Pas de protection contre le bruteforce sur `/auth/login`, `/auth/register/request-code` et `/complaints/track/{ref}`.
*   **Validation des certificats SSL/TLS sur le canal Base de Donnees backend :** Manque du certificat de l'autorite de certification (CA) Aiven pour forcer `ssl_verify_cert=True` au niveau du backend FastAPI.
*   **Journalisation d'audit (Audit Trail) :** Pas d'historique immuable des modifications de statuts de reclamations.

---

## 2. Points Faibles (Failles de Securite)

### 2.1 IDOR / BOLA Critique sur le Suivi des Reclamations
*   **Fichiers concernes :** `backend/main.py` (route `/complaints/track/{ref}`), `app/api/complaints/track/[ref]/route.ts`
*   **Description :** L'API de suivi des reclamations ne requiert aucune authentification et n'effectue aucun controle de propriete. N'importe quel internaute peut soumettre une requete de suivi.
*   **Facteur aggravant :** Le format de reference est hautement predictible (`CIT-2026-XXXX` avec `XXXX` un nombre aleatoire entre 1000 et 9999). Avec seulement 9 000 combinaisons possibles et aucun mecanisme de limitation de debit sur cette route, un attaquant peut scrapper l'integralite de la base de donnees des reclamations en quelques minutes par force brute.
*   **Donnees exposees :** Le nom complet, l'e-mail du citoyen et la description detaillee de la reclamation (qui contient frequemment des details prives ou des donnees sensibles).

### 2.2 Generateur de Mots de Passe par IA Non Securise
*   **Fichiers concernes :** `backend/SGP.py`, `backend/main.py` (route `/auth/password/generate`)
*   **Description :** Le generateur utilise les modules `random` standard de Python et `numpy.random.choice`, qui ne sont pas des generateurs de nombres pseudo-aleatoires cryptographiquement securises (CSPRNG).
*   **Vulnerabilite structurelle :** L'utilisation d'un modele LSTM (Keras) pour generer des mots de passe introduit une forte dependance statistique par rapport au corpus d'entrainement (`good_data.pkl`). Les mots de passe generes presentent des motifs linguistiques ou structurels predictibles, ce qui reduit considerablement leur entropie et facilite les attaques par dictionnaire ou par reseau de neurones adverse.
*   **Risque d'execution de code :** L'utilisation de `pickle.load` pour charger les fichiers `.pkl` du modele au demarrage de l'API expose le serveur a une execution de code arbitraire en cas de compromission du systeme de fichiers ou d'alteration des artefacts du modele.

### 2.3 Stockage de Pieces Jointes dans un Bucket Public
*   **Fichier concerne :** `backend/storage.py`
*   **Description :** Les documents joints (cartes d'identite, justificatifs administratifs, recus de reclamations au format PDF) sont televerses dans un dossier public Supabase accessible via une URL statique directe : `/storage/v1/object/public/complaints/...`. Bien que le nom du fichier contienne un UUID, l'acces a ces fichiers n'est soumis a aucun jeton d'autorisation. Un lien divulgue ou intercepte expose indefiniment la piece jointe contenant des donnees PII.

### 2.4 Liaison de Base de Donnees Sans Verification de Certificat (MITM)
*   **Fichier concerne :** `backend/database.py`
*   **Description :** La configuration du pool de connexions definit `ssl_verify_cert=False`. Bien que la communication soit chiffree (SSL active), l'identite du serveur MySQL d'Aiven n'est pas validee. Cela rend le serveur vulnerable a une attaque de type Man-In-The-Middle (MITM) sur le reseau interne ou d'hebergement.

### 2.5 Injection de Caracteres Jokers dans les Requetes Administratives LIKE
*   **Fichier concerne :** `backend/main.py` (route `/admin/complaints`)
*   **Description :** Bien que la requete SQL utilise des parametres prepares contre les injections SQL classiques, la valeur de `search_query` n'est pas nettoyee des caracteres speciaux SQL (`%` et `_`). Un attaquant ou un administrateur malveillant saisissant `%` dans le champ de recherche provoquera une analyse complete de la table (Full Table Scan) en retournant tous les enregistrements, entrainant une fuite d'informations ou un deni de service (DoS) par epuisement de ressources.

---

## 3. Ameliorations Proposees

1.  **Securisation du Suivi par Authentification Double :**
    Modifier la route `/complaints/track/{ref}` pour exiger que l'utilisateur soit connecte et comparer l'adresse e-mail associee a la reclamation (en base de donnees) avec celle de la session active du citoyen. Si l'utilisateur n'est pas connecte ou n'est pas le proprietaire de la reclamation, refuser l'acces.
2.  **Remplacement du Generateur de Mots de Passe :**
    Remplacer le script base sur l'apprentissage profond (LSTM) et Pickle par une methode utilisant le module standard `secrets` de Python (qui s'appuie sur le CSPRNG du systeme d'exploitation).
    ```python
    import secrets
    import string

    def generate_secure_password(length: int = 20) -> str:
        alphabet = string.ascii_letters + string.digits + "!@#$%^&*()-_=+"
        return "".join(secrets.choice(alphabet) for _ in range(length))
    ```
3.  **Privatisation des Fichiers dans Supabase :**
    Configurer le bucket de stockage de Supabase en mode **Prive**. Lors de la consultation par un utilisateur autorise (le citoyen proprietaire ou un administrateur valide), generer une URL signee temporaire (duree de validite de 5 a 15 minutes) a l'aide de l'API Supabase Storage.
4.  **Chiffrement Symetrique des Donnees Critiques (CIN et Telephone) :**
    Mettre en oeuvre un chiffrement au niveau applicatif (par exemple avec la bibliotheque `cryptography` et l'algorithme AES-256 en mode CBC ou GCM) avant d'ecrire le CIN ou le telephone en base de donnees.
5.  **Validation Stricte du Certificat SSL de la Base de Donnees :**
    Telecharger le certificat CA racine d'Aiven, l'inclure de maniere securisee dans les variables d'environnement, et configurer la connexion MySQL pour utiliser ce fichier de certificat avec le parametre `ssl_verify_cert=True`.
6.  **Protection Contre le Bruteforce (Rate Limiting global) :**
    Etendre le middleware de limitation de debit base sur Redis a l'ensemble des endpoints sensibles d'authentification et de suivi de reclamations.

---

## 4. Rapport Academique (Pret pour le Rapport de PFE)

### 4.x — Securite et Conformite Technique du Portail

#### 4.x.1 — Analyse du Modele de Securite Implemente

La securite du portail E-Citizen repose sur une separation claire entre les responsabilites du serveur mandataire (Next.js) et la couche de services metier (FastAPI).

##### 4.x.1.1 — Authentification et Gestion des Sessions
L'authentification s'appuie sur deux mecanismes distincts selon le canal d'acces :
*   **Authentification Classique et Google OAuth :** La persistance des sessions s'effectue via un cookie securise nomme `ecitizen_session`. Ce cookie est configure avec les attributs `httpOnly=true` (protection contre les failles XSS) et `sameSite=lax` (attenuation des attaques CSRF).
*   **Signature de Session :** Le jeton de session n'est pas un simple identifiant aleatoire mais un payload structure encode en base64, dont l'integrite est garantie par une signature HMAC-SHA256 a l'aide d'une cle secrete stockee dans les variables d'environnement (`AUTH_SESSION_SECRET`). La verification utilise une comparaison en temps constant via la fonction `crypto.timingSafeEqual` pour neutraliser les attaques par canal auxiliaire (Timing Attacks).
*   **Double Authentification OTP (Google OAuth) :** L'authentification via Google inclut une etape obligatoire d'envoi d'un code de verification a usage unique (OTP) genere de maniere cryptographiquement securisee via `crypto.randomInt()`, reduisant les risques de detournement de flux OAuth.

##### 4.x.1.2 — Autorisation Applicative et Inter-serveurs
*   **Middleware Edge :** L'acces aux interfaces administratives (`/admin/*`) est intercepte par le middleware Next.js, qui valide l'integrite de la session et le role associe (`role === 'admin'`) avant de router la requete.
*   **Securisation inter-serveurs (Next.js <-> FastAPI) :** Les requetes adressees au backend FastAPI pour les operations d'administration sont authentifiees par un en-tete proprietaire `X-Admin-Token` dont la valeur correspond a une cle secrete partagee (`HF_ADMIN_TOKEN`). La validation cote backend est assuree par la fonction `secrets.compare_digest()`.

#### 4.x.2 — Diagnostic des Risques et Vulnerabilites Majeures

En depit de ces mecanismes de defense peripherique, plusieurs vulnerabilites architecturales et logiques ont ete identifiees lors de l'audit de securite du code source.

##### 4.x.2.1 — Faille de Controle d'Acces au Niveau des Objets (IDOR / BOLA)
Le mecanisme de suivi des requetes via la route `/complaints/track/{ref}` presente une vulnerabilite critique d'exposition directe d'objets (Broken Object Level Authorization). L'application ne verifie pas si l'utilisateur demandant le suivi est le proprietaire legitime de la reclamation. De plus, l'espace d'adressage des references (`CIT-2026-XXXX` ou `XXXX` est compris entre 1000 et 9999) offre une entropie tres faible de seulement 9 000 combinaisons possibles. L'absence de restriction d'appel (Rate Limiting) sur cet endpoint permet d'exfiltrer la totalite de la base de donnees par simple balayage sequentiel.

##### 4.x.2.2 — Generation Faible de Mots de Passe par Modele Predictif
Le module de generation automatique de mots de passe (`SGP.py`) repose sur un reseau de neurones recurrent (LSTM) charge depuis des fichiers de serialisation Pickle. Cette implementation pose trois problemes majeurs :
1.  **Faiblesse de l'alea :** L'usage des generateurs pseudo-aleatoires standards (`numpy.random` et `random`) a la place de sources cryptographiques (CSPRNG) rend le flux predictible si l'etat interne de l'algorithme est reconstruit.
2.  **Reduction de l'entropie :** Le modele de deep learning genere des sequences de caracteres qui imitent les structures statistiques du corpus d'entrainement (`good_data.pkl`). Par consequent, l'espace des mots de passe generes est restreint a des patterns previsibles, ce qui facilite grandement les attaques par dictionnaire assistees par ordinateur.
3.  **Securite d'execution :** L'utilisation de `pickle.load()` introduit un risque d'injection de code par deserialisation non securisee si un tiers parvient a modifier les fichiers `.pkl` sur le serveur.

##### 4.x.2.3 — Exposition des Pieces Jointes Legales (PII)
Les documents televerses par les citoyens a l'etape 3 du formulaire (cartes d'identite, documents d'etat civil) sont achemines vers un bucket public Supabase Storage. Bien que le chemin contienne un identifiant unique universel (UUID), le fichier reste lisible de maniere anonyme sur Internet via son URL publique directe. Le modele de securite ne respecte pas le principe du moindre privilege pour les donnees sensibles a caractere personnel.

##### 4.x.2.4 — Liaison Base de Donnees non Verifiee
La configuration du pool de connexions MySQL cote FastAPI desactive la verification du certificat du serveur de base de donnees (`ssl_verify_cert=False`). Bien que le flux reseau soit chiffre, l'absence de verification d'identite expose la liaison de donnees a des attaques de type interception active et usurpation (Man-in-the-Middle) sur le reseau de l'hebergeur.

#### 4.x.3 — Plan d'Actions et Remediations Techniques

Pour garantir la conformite avec la reglementation nationale sur la protection des donnees a caractere personnel (Loi 09-08 de la CNDP) et corriger les failles detectees, les correctifs applicatifs suivants sont recommandes.

##### 4.x.3.1 — Securisation de la route de suivi (Correctif BOLA)
Restreindre la route de suivi de Next.js pour exiger une session citoyenne valide et verifier la correspondance avec l'e-mail de l'enregistrement en base de donnees.

```typescript
// app/api/complaints/track/[ref]/route.ts
import { NextResponse } from "next/server";
import { getAuthSessionFromCookieHeader } from "@/lib/authSession";

export async function GET(
  request: Request,
  { params }: { params: { ref: string } }
) {
  try {
    const session = getAuthSessionFromCookieHeader(request.headers.get("cookie"));
    if (!session) {
      return NextResponse.json({ success: false, error: "Connexion requise." }, { status: 401 });
    }

    const { ref } = params;
    const backendUrl = process.env.HF_BACKEND_URL;
    const trackUrl = `${backendUrl}/complaints/track/${ref}`;

    const response = await fetch(trackUrl, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ success: false, error: "Reclamation non trouvee." }, { status: 404 });
    }

    const result = await response.json();
    
    // Verification stricte de propriete de la reclamation
    if (result.success && result.data) {
      if (result.data.email.toLowerCase() !== session.email.toLowerCase() && session.role !== "admin") {
        return NextResponse.json({ success: false, error: "Acces non autorise a cette reclamation." }, { status: 403 });
      }
      
      // Filtrer les details sensibles pour l'affichage citoyen standard
      const { resolution_details, signatory, ...publicData } = result.data;
      return NextResponse.json({ success: true, data: publicData });
    }

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ success: false, error: "Erreur serveur." }, { status: 500 });
  }
}
```

##### 4.x.3.2 — Implementation d'un CSPRNG pour les Mots de Passe
Remplacer le generateur par IA par une implementation robuste conforme a la norme NIST.

```python
# Remplacement de SGP.py
import secrets
import string

def generate_secure_password(length: int = 20) -> str:
    """Genere un mot de passe de haute entropie a l'aide d'un CSPRNG."""
    length = max(12, min(int(length), 64))
    
    # Definition des classes de caracteres reglementaires
    upper = string.ascii_uppercase
    lower = string.ascii_lowercase
    digits = string.digits
    special = "!@#$%&*()-_=+[]{}?"
    
    all_chars = upper + lower + digits + special
    
    # Assurer la presence d'au moins un caractere de chaque groupe
    password = [
        secrets.choice(upper),
        secrets.choice(lower),
        secrets.choice(digits),
        secrets.choice(special)
    ]
    
    # Completer le mot de passe de maniere aleatoire
    password += [secrets.choice(all_chars) for _ in range(length - 4)]
    
    # Melanger la liste pour eviter les positions fixes
    secrets.SystemRandom().shuffle(password)
    
    return "".join(password)
```
