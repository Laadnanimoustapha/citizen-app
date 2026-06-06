# Backend Architecture Audit — Portail E-Citoyen

**Project:** E-Citizen Complaint Portal (Portail de Reclamation en Ligne)
**Stack:** Python 3.10 / FastAPI · MySQL (Aiven) · Supabase Storage · Redis (Upstash) · Next.js 14 API Routes (BFF Layer) · Deployed on Hugging Face Spaces + Vercel
**Audit Level:** Senior Backend Architect
**Date:** June 2026

---

## 1. Overall Score

| Category | Score |
|---|---|
| API Design | 6 / 10 |
| Project Structure | 5 / 10 |
| Business Logic | 7 / 10 |
| Authentication & Authorization | 7 / 10 |
| Error Handling | 6 / 10 |
| Scalability | 5 / 10 |
| Security | 7 / 10 |
| Database Design | 4 / 10 |
| **Global Score** | **6.1 / 10** |

---

## 2. Architecture Overview

The system employs a two-layer backend architecture:

```
Browser / Client
      |
      v
[Next.js BFF Layer — Vercel]        <- Handles sessions, PDF generation, email
      |
      v
[FastAPI Python Backend — HF Spaces] <- Handles persistence, storage, admin logic
      |
      v
[Aiven MySQL]   [Supabase Storage]   [Upstash Redis]
```

This proxy pattern is architecturally sound for a student project: it keeps database credentials off the browser, centralises CORS, and isolates concerns. However, several gaps in each layer reduce the overall maturity of the system.

---

## 3. Strengths

- **bcrypt password hashing** is correctly applied with `checkpw` — no plaintext comparison.
- **`secrets.compare_digest`** is used for token comparison, preventing timing attacks.
- **CORS is not open** — origins are restricted via `ALLOWED_ORIGINS` env variable.
- **Admin token dependency injection** via FastAPI `Depends` is applied consistently across all protected routes.
- **Connection pooling** is present in both `database.py` (Python) and `lib/db.ts` (Node), avoiding per-request connections.
- **OTP verification flow** uses AES-256-GCM with a random IV — correct cryptographic primitive for encrypting state in a cookie.
- **HMAC-SHA256 session token** with timing-safe comparison is used in middleware — significantly better than a simple JWT without secret rotation.
- **Rate limiting** on complaint submission via Upstash Redis is present and avoids blocking on Redis failure (fail-open with a log).
- **File validation** checks both extension and decoded size before storage.

---

## 4. Missing Elements

| # | Missing Element | Severity |
|---|---|---|
| 1 | No input sanitization layer (XSS / SQL injection via LIKE) | High |
| 2 | No pagination on `GET /admin/complaints` | High |
| 3 | No `updated_at` column in `complaints` table | Medium |
| 4 | No database indexes on critical columns | High |
| 5 | No request body size limit in FastAPI | Medium |
| 6 | No structured logging (all `print()`) | Medium |
| 7 | No API versioning (`/v1/`) | Low |
| 8 | No global exception handler in FastAPI | Medium |
| 9 | No MIME type verification for uploaded files (only extension) | High |
| 10 | No `resolution_details` / `signatory` columns in `schema.sql` | High |
| 11 | `pyjwt` is installed but never used — dead dependency | Low |
| 12 | `supabase` SDK is installed but storage uses raw httpx — inconsistency | Low |
| 13 | No health check for database connectivity | Medium |
| 14 | No `DELETE` method on admin routes | Low |
| 15 | No audit log table (who changed what, when) | Medium |

---

## 5. Weak Points

### 5.1 Database Schema — Critical Gaps

The `schema.sql` file is incomplete and inconsistent with the running application:

- `resolution_details` and `signatory` columns are referenced in `main.py` (lines 498–501) but are **absent from `schema.sql`**. The database was migrated manually or via a separate query, but the schema file does not reflect this. This is a documentation and reproducibility failure.
- The `users` table has a default role of `'admin'`, meaning **every registered user gets admin privileges by default** unless the insert explicitly sets `'citizen'`. The register endpoint does pass `'citizen'`, but the column default is a silent risk.
- No indexes are defined. The queries `WHERE reference_number = %s`, `WHERE email = %s`, and `GROUP BY status` run full table scans at scale.
- All date fields in `birth_registrations` and `death_registrations` are stored as `VARCHAR(20)`, not `DATE` or `DATETIME`. This prevents any date-range filtering, sorting, or database-level validation.

### 5.2 Reference Number Generation — Race Condition

```python
# main.py:268-277
for _ in range(10):
    rand_val = str(secrets.randbelow(9000) + 1000)
    candidate_ref = f"CIT-2026-{rand_val}"
    check_query = "SELECT id FROM complaints WHERE reference_number = %s"
    coll = execute_query(check_query, (candidate_ref,), is_select=True)
    if not coll:
        reference_number = candidate_ref
        break
```

This is a **check-then-act race condition**. Two concurrent requests can both query for the same candidate, find it absent, and both attempt to insert. The `UNIQUE` constraint on `reference_number` will cause one to fail with a 500 rather than a clean retry. The correct approach is to generate the reference and let the database UNIQUE constraint enforce uniqueness, catching the `IntegrityError` and retrying.

Additionally, `CIT-2026-XXXX` is hardcoded to 2026. In January 2027 this becomes incorrect without a code change.

### 5.3 Search Query — Unparameterized LIKE with User Input

```python
# main.py:442-444
if search_query:
    query += " AND (reference_number LIKE %s OR full_name LIKE %s OR cin LIKE %s)"
    like_str = f"%{search_query}%"
```

The `%s` parameterization protects against SQL injection, which is correct. However, LIKE patterns with a leading wildcard (`%search%`) **cannot use indexes** and perform a full table scan on every keystroke. At scale, this will degrade. Additionally, `search_query` is not stripped or length-limited, allowing extremely long strings to be passed.

### 5.4 Logging — Production-Unsafe `print()` Statements

All error reporting is done via `print()`:

```python
print(f"Database insertion failed: {e}")
print(f"Redis rate limiting error: {e}")
print(f"Admin stats query failed: {e}")
```

`print()` in Python is unbuffered per line in most container environments and provides no log levels, no structured fields (no request ID, no timestamp, no user context), and no searchability. A production system requires a structured logger (`logging` module with JSON formatter, or `structlog`).

More critically, exception objects `{e}` may contain **database error messages that include table names, column names, or query fragments**, which is an information disclosure risk if logs are accessible.

### 5.5 No Global Exception Handler

FastAPI has no `@app.exception_handler(Exception)` defined. An unhandled exception will return a raw 500 with a default FastAPI traceback response. This can leak internal details (stack frames, library versions, file paths) to the client in some deployment configurations.

### 5.6 Rate Limiting — IP Only, No User Identity

The rate limiter uses `client_ip` as the key:

```python
redis_key = f"rate_limit:complaint:{client_ip}"
```

On Hugging Face Spaces, all traffic arriving from Vercel's serverless functions will originate from **Vercel's IP pool**, not the citizen's real IP. This means the rate limiter will either be permanently bypassed or will incorrectly block all users simultaneously when the limit is hit.

The correct approach for a proxied architecture is to pass the citizen's real IP in a custom header (e.g., `X-Forwarded-For`) from the Next.js layer, verify it is trusted, and use that for rate limiting.

### 5.7 `SGP.py` — CSPRNG Not Used for Seeding

```python
# SGP.py:74
current_text = random.choice(brain["good_data"])[:SEQ_LENGTH].ljust(SEQ_LENGTH)
```

The seed selection uses Python's `random.choice`, which is based on the Mersenne Twister PRNG — **not cryptographically secure**. While the ML model adds entropy, the seed selection is deterministic and predictable if the RNG state is known. For a feature marketed as "AI password generation," the seed should use `secrets.choice` to ensure the starting sequence is unpredictable.

Also, `np.random.choice` on line 65 uses NumPy's default PRNG, which is also not cryptographically secure.

### 5.8 `database.py` — SSL Certificate Not Verified

```python
ssl_verify_cert=False
```

This disables server certificate validation. While `ssl_disabled=False` keeps the transport encrypted, disabling certificate verification makes the connection vulnerable to a man-in-the-middle attack. For a production system connecting to a managed database (Aiven), the correct approach is to use the CA certificate provided by Aiven.

### 5.9 No Pagination on Admin List Endpoint

```python
@app.get("/admin/complaints", dependencies=[Depends(require_admin_token)])
def list_admin_complaints(...):
    query = "SELECT ... FROM complaints WHERE 1=1 ..."
```

No `LIMIT` or `OFFSET` is applied. As the number of complaints grows, this endpoint will load the entire table into memory on every request. At 10,000 records, this becomes a latency and memory issue. At 100,000, it is a service outage risk.

### 5.10 BFF Layer — No Body Size Guard

The Next.js submit route accepts `request.json()` without any content-length check. A malicious actor could send a 100 MB JSON body and exhaust the serverless function's memory. Vercel has a 4.5 MB body limit by default for serverless functions, which provides a partial safeguard, but the application layer should explicitly validate payload size.

---

## 6. Improvement Recommendations

### Priority 1 — Immediate (Before Defense)

| Recommendation | Action |
|---|---|
| Fix `schema.sql` | Add `resolution_details TEXT`, `signatory VARCHAR(255)`, `updated_at TIMESTAMP` to the `complaints` table. Change `users.role` default to `'citizen'`. |
| Add indexes | `CREATE INDEX idx_complaints_ref ON complaints(reference_number)`, `CREATE INDEX idx_users_email ON users(email)`, `CREATE INDEX idx_complaints_status ON complaints(status)` |
| Fix race condition | Wrap reference number insert in a try/catch on `IntegrityError` and retry, instead of check-then-act. |
| Replace `print()` with `logging` | Configure `logging.basicConfig(level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')` and use `logger.error(...)` throughout. |
| Add global exception handler | `@app.exception_handler(Exception)` returning a generic 500 with no internal detail. |

### Priority 2 — Architecture Improvements

| Recommendation | Action |
|---|---|
| Pagination | Add `page: int = 1` and `limit: int = 50` parameters to `GET /admin/complaints`. Apply `LIMIT %s OFFSET %s` to the query. |
| Fix rate limiter for proxy | Read `X-Forwarded-For` from the Vercel BFF and pass it as `X-Real-IP` to the FastAPI backend. Apply an allowlist of trusted proxy IPs. |
| MIME type verification | Use `python-magic` or read file magic bytes to verify that the uploaded file's actual format matches the declared extension. |
| API versioning | Prefix all routes with `/v1/` and register them on a separate `APIRouter`. |
| Audit log table | Add a `complaint_audit_log` table: `(id, complaint_id, changed_by, old_status, new_status, changed_at)`. Insert a row on every status update. |

### Priority 3 — Long-Term

| Recommendation | Action |
|---|---|
| Replace static admin token with JWT | Implement short-lived JWTs (15 min) with refresh tokens for admin sessions instead of a single long-lived shared secret. |
| Enable SSL cert verification | Obtain Aiven's CA certificate, mount it in the container, and set `ssl_ca=path` in the pool config. |
| Replace `random` with `secrets` in SGP | Replace `random.choice(brain["good_data"])` with `secrets.choice(brain["good_data"])`. |
| Search via full-text index | Add `FULLTEXT INDEX` on `full_name`, `reference_number`, or migrate to Elasticsearch for admin search. |
| Structured logging with correlation IDs | Add a FastAPI middleware that generates a `request_id` UUID per request and injects it into all log lines. |

---

## 7. Professional PFE Report Section

---

### Architecture du Backend — Portail de Reclamation en Ligne

#### 7.1 Vue d'ensemble

Le systeme backend du Portail E-Citoyen repose sur une architecture bicouche deliberement separee selon les responsabilites :

- **Couche BFF (Backend For Frontend)** : implementee sous forme de routes API Next.js (App Router), deployee sur Vercel. Elle prend en charge la gestion des sessions utilisateurs, la generation de PDF, l'envoi de notifications par email, et la validation de premier niveau des requetes entrantes.
- **Couche Metier (Core API)** : implementee en Python avec le framework FastAPI, deployee sur Hugging Face Spaces via Docker. Elle est responsable de la persistance des donnees, de la gestion des pieces jointes, de l'administration des reclamations, et de l'exposition des donnees protegees par token.

Cette separation garantit que les identifiants de base de donnees et le token d'administration ne sont jamais exposes au navigateur du citoyen.

#### 7.2 Stack Technique

| Composant | Technologie | Justification |
|---|---|---|
| API principale | FastAPI 0.110 (Python 3.10) | Performance asynchrone native, validation Pydantic integree, documentation OpenAPI automatique |
| Base de donnees | MySQL 8 (Aiven Cloud) | Fiabilite relationnelle, support SSL, service manage avec haute disponibilite |
| Stockage de fichiers | Supabase Storage | Acces par URL publique, integration simple via REST, gratuitement dans le plan gratuit |
| Rate Limiting | Upstash Redis (REST) | Redis sans serveur, compatible avec un environnement de deploiement stateless |
| Session utilisateur | HMAC-SHA256 (cookie signe) | Plus leger qu'un JWT complet, resistant aux attaques par timing grace a `secrets.compare_digest` |
| OTP signup | AES-256-GCM (cookie chiffre) | Chiffrement authentifie, garantit l'integrite et la confidentialite du token OTP temporaire |
| Conteneurisation | Docker (python:3.10-slim) | Image minimale, reproductibilite garantie entre les environnements |

#### 7.3 Endpoints Exposes

**Authentification**

| Methode | Route | Protection | Description |
|---|---|---|---|
| `POST` | `/auth/login` | Aucune | Verification bcrypt + retour de role |
| `POST` | `/auth/register` | Aucune | Hashage bcrypt + insertion utilisateur |
| `POST` | `/auth/password/generate` | Aucune | Generation par modele LSTM (REMAKA) |

**Reclamations**

| Methode | Route | Protection | Description |
|---|---|---|---|
| `POST` | `/complaints/submit` | Redis rate-limit | Enregistrement + upload PDF et pieces jointes |
| `GET` | `/complaints/track/{ref}` | Aucune (donnees partielles) | Suivi public par reference |

**Administration**

| Methode | Route | Protection | Description |
|---|---|---|---|
| `GET` | `/admin/stats` | X-Admin-Token | Statistiques par statut |
| `GET` | `/admin/complaints` | X-Admin-Token | Liste filtrable des reclamations |
| `GET` | `/admin/complaints/{id}/attachments` | X-Admin-Token | Pieces jointes d'une reclamation |
| `PUT` | `/admin/complaints/{id}/status` | X-Admin-Token | Mise a jour du statut et resolution |
| `POST` | `/admin/complaints/{id}/resolution-pdf` | X-Admin-Token | Upload du document de resolution |

**Interne**

| Methode | Route | Protection | Description |
|---|---|---|---|
| `GET` | `/internal/complaints/{ref}` | Bearer token | Acces PII complet pour generation PDF |

#### 7.4 Mecanismes de Securite Implementes

**Authentification par token partage**

Le backend FastAPI et la couche BFF Next.js partagent un secret commun (`HF_ADMIN_TOKEN` / `ADMIN_API_SECRET`) transmis via l'en-tete HTTP `X-Admin-Token`. La comparaison est realisee avec `secrets.compare_digest`, resistant aux attaques par canal cache (timing attacks).

**Sessions utilisateur signees**

Les sessions citoyens sont stockees dans un cookie HttpOnly signe par HMAC-SHA256. Le middleware Next.js intercepte toutes les requetes vers `/admin/*` et verifie la signature et l'expiration du token avant d'autoriser l'acces. L'implementation utilise l'API Web Crypto (SubtleCrypto) compatible avec l'Edge Runtime de Vercel.

**Hachage des mots de passe**

Les mots de passe sont haches avec `bcrypt` (facteur de cout par defaut : 12 rounds). Aucune comparaison en clair n'est realisee. La fonction `checkpw` est encapsulee dans un bloc try/except pour gerer les erreurs d'encodage.

**Validation des fichiers**

Chaque piece jointe est soumise a deux verifications : (1) l'extension de fichier doit appartenir a la liste blanche `{.pdf, .jpg, .jpeg, .png}`, et (2) la taille du fichier decode ne doit pas depasser 5 Mo.

**Limitation du debit (Rate Limiting)**

Les soumissions de reclamations sont limitees a 3 par adresse IP par periode de 10 minutes, via Upstash Redis (API REST sans serveur). En cas d'indisponibilite de Redis, le systeme est configure en mode fail-open pour ne pas bloquer les utilisateurs legitimes.

#### 7.5 Schema de Base de Donnees

Le systeme utilise trois tables relationnelles :

- **`users`** : stocke les comptes administrateurs et citoyens (email unique, hash bcrypt, role).
- **`complaints`** : centralise les informations du citoyen et de la reclamation dans une meme entite pour simplifier les requetes de suivi.
- **`complaint_attachments`** : reference les URL Supabase des fichiers associes a une reclamation, avec cle etrangere cascadee.

#### 7.6 Points d'Amelioration Identifies

Plusieurs axes d'amelioration ont ete identifies au terme de l'analyse architecturale :

1. **Pagination** : l'endpoint `GET /admin/complaints` retourne l'ensemble des enregistrements sans limite. L'ajout de parametres `page` et `limit` est indispensable avant un deploiement en charge reelle.
2. **Indexation** : aucun index n'est defini sur les colonnes de recherche (`reference_number`, `email`, `status`). Des index appropriees reduiraient significativement la latence des requetes de filtrage.
3. **Logging structure** : le recours aux instructions `print()` doit etre remplace par le module `logging` Python avec un formateur JSON pour permettre une recherche et une alerting efficaces en production.
4. **Verification du certificat SSL** : la connexion MySQL desactive la verification du certificat serveur (`ssl_verify_cert=False`). L'utilisation du certificat CA fourni par Aiven est necessaire pour empecher toute attaque de type man-in-the-middle.
5. **Condition de course** : la generation du numero de reference utilise un pattern check-then-act susceptible d'etre contourne sous forte concurrence. La gestion de l'exception `IntegrityError` sur la contrainte UNIQUE constitue la solution correcte.

---

## 8. Summary Scorecard

```
API Design          ██████░░░░  6/10  — Clean routes, missing versioning & pagination
Project Structure   █████░░░░░  5/10  — Flat single-file backend, no separation of concerns
Business Logic      ███████░░░  7/10  — Reference logic correct, race condition present
Authentication      ███████░░░  7/10  — Good crypto primitives, shared secret is a ceiling
Error Handling      ██████░░░░  6/10  — No global handler, print() logging, info leakage risk
Scalability         █████░░░░░  5/10  — No pagination, no indexes, IP-based rate limit broken
Security            ███████░░░  7/10  — bcrypt, timing-safe compare, CORS restricted
Database Design     ████░░░░░░  4/10  — No indexes, schema incomplete, VARCHAR dates

Global              6.1 / 10
```
