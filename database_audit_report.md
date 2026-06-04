# Database Architecture Audit — E-Citizen Portal
**Moroccan E-Citizen Complaint Management Platform**
Auditor: Senior Database Architect · Audit Date: 2026-06-03 · Engine: Aiven MySQL

---

## Overall Score: 5.5 / 10

| Dimension | Score | Verdict |
|---|---|---|
| Schema Design & Normalization | 4/10 | Denormalized in production; full 3NF schema exists only in docs |
| Relationships & Referential Integrity | 5/10 | One FK present; six others documented but not implemented |
| Constraints & Data Integrity | 4/10 | Minimal ENUMs, no CHECK constraints, weak typing |
| Indexes & Query Performance | 5/10 | Critical indexes missing; reference_number collision loop is fragile |
| Connection Management | 7/10 | Pool exists; `ssl_verify_cert=False` is a liability |
| Security | 6/10 | Parameterized queries throughout; one LIKE injection vector; PII unencrypted |
| Documentation | 6/10 | Full design document exists but is completely disconnected from actual DDL |
| Data Consistency | 3/10 | Two separate schemas for two separate databases; no migration system |

---

## 1. What Was Audited

Four distinct layers were examined:

| Layer | File |
|---|---|
| Production DDL | `database/schema.sql` |
| Documented (target) schema | `docs/database_design.md` |
| Backend data access layer | `backend/database.py` + `backend/main.py` |
| Frontend data access layer | `lib/db.ts` |

The central finding is a **schema bifurcation**: the production schema and the documented design are two entirely different databases. The production schema has 3 tables. The documented design has 9 tables. Neither drives the other.

---

## 2. Production Schema — Critical Defects

### 2.1 Denormalization: Citizen Data Is Repeated Per Complaint

```sql
-- Current (denormalized)
CREATE TABLE complaints (
    full_name  VARCHAR(255) NOT NULL,
    cin        VARCHAR(50)  NOT NULL,
    phone      VARCHAR(50)  NOT NULL,
    email      VARCHAR(255) NOT NULL,
    ...
);
```

If citizen **Mohammed Alami** submits 3 complaints, his name, CIN, phone, and email are stored 3 times. This violates **1NF/2NF** and creates:

- Update anomalies: a phone number change requires updating N rows
- Orphaned PII: deleting a complaint does not remove the citizen's identity data
- No citizen history: impossible to query "all complaints by this CIN"

**Fix:** Extract citizen identity into a `citizens` table, link via `citizen_id FK`.

---

### 2.2 `status` Column Uses VARCHAR, Not ENUM

```sql
-- Current
status VARCHAR(50) DEFAULT 'submitted'
```

The application logic enforces three valid states (`submitted`, `review`, `resolved`), but the database accepts any string. A typo like `"reveiw"` passes silently and corrupts the admin dashboard filters.

```sql
-- Required
status ENUM('submitted', 'review', 'resolved') DEFAULT 'submitted'
```

---

### 2.3 `role` Column Uses VARCHAR, Not ENUM

```sql
-- Current
role VARCHAR(50) DEFAULT 'admin'
```

Same problem. The only valid roles are `admin` and `citizen`, but the column accepts arbitrary strings. A row with `role = 'superuser'` would bypass all role checks silently.

```sql
-- Required
role ENUM('admin', 'citizen') DEFAULT 'citizen'
```

---

### 2.4 Date Columns Stored as VARCHAR

In `lib/db.ts`, the `birth_registrations` and `death_registrations` tables store all date values as `VARCHAR(20)`:

```sql
father_dob    VARCHAR(20),
newborn_dob   VARCHAR(20),
death_date    VARCHAR(20),
```

This means:
- Date arithmetic is impossible at the database level
- Sorting by date returns lexicographic order, not chronological
- No `CHECK` constraint can enforce valid date format
- Index efficiency for range queries is zero

```sql
-- Required
father_dob  DATE NOT NULL,
death_date  DATE NOT NULL,
```

---

### 2.5 No `updated_at` Audit Column

The `complaints` table records when a complaint was created but not when it was last modified. Every `UPDATE complaints SET status = ...` call from the admin panel leaves no timestamp trace in the row itself.

```sql
-- Missing
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
```

---

### 2.6 Hardcoded Admin Credential in DDL

```sql
-- Line 18-19 of schema.sql
INSERT INTO users (full_name, email, password_hash, role)
VALUES ('LAADNANI', 'mostaphaladni3@gmail.com', 'hashed_password_here', 'admin');
```

The placeholder `'hashed_password_here'` is a plaintext string committed to source control. This seed data:

- Exposes a real email address in a version-controlled file
- Cannot be securely deployed without manual editing before every run
- Bypasses the bcrypt hashing that the application layer enforces at runtime

**Fix:** Remove from schema.sql. Provision the admin user via a separate, gitignored seed script that calls `bcrypt.hashpw()` before insertion.

---

### 2.7 `complaint_attachments` Lacks a File Type Column

```sql
CREATE TABLE complaint_attachments (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    file_name   VARCHAR(255) NOT NULL,
    file_url    VARCHAR(1000) NOT NULL,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);
```

There is no `mime_type`, `file_size_bytes`, or `attachment_type` column. As a result, the database cannot distinguish a receipt PDF from an evidence image from a resolution document. The admin panel has no structured way to separate "original attachments" from "resolution PDFs".

---

### 2.8 Reference Number Generation Is Fragile

```python
# backend/main.py lines 268-277
for _ in range(10):
    rand_val = str(secrets.randbelow(9000) + 1000)
    candidate_ref = f"CIT-2026-{rand_val}"
    check_query = "SELECT id FROM complaints WHERE reference_number = %s"
    coll = execute_query(check_query, (candidate_ref,), is_select=True)
    if not coll:
        reference_number = candidate_ref
        break
```

- The reference space is `CIT-2026-1000` to `CIT-2026-9999` = **9,000 possible values**
- After ~6,000 complaints (~67% saturation), collision probability per attempt exceeds 67%
- The 10-retry loop can fail in production, returning HTTP 500 to the citizen
- The check-then-insert is **not atomic**: two concurrent requests can generate the same reference and both pass the collision check before either inserts

**Fix:** Use a database sequence or `UUID()`. The `UNIQUE` constraint on `reference_number` is the correct safety net, but the retry loop should catch the `IntegrityError` from a duplicate insert, not rely on a pre-check.

---

## 3. Access Layer Defects

### 3.1 LIKE Injection Vector in Admin Search

```python
# backend/main.py lines 441-444
if search_query:
    query += " AND (reference_number LIKE %s OR full_name LIKE %s OR cin LIKE %s)"
    like_str = f"%{search_query}%"
    params.extend([like_str, like_str, like_str])
```

The `search_query` value is passed as a parameterized value, which prevents SQL injection. However, the value is wrapped in `%...%` without escaping the `%` and `_` wildcard characters that `search_query` itself may contain. A search for `%` matches every row. A search for `_` matches any single character in that position.

**Fix:**
```python
escaped = search_query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
like_str = f"%{escaped}%"
```

---

### 3.2 `ssl_verify_cert=False` in Backend Pool

```python
# backend/database.py line 39
ssl_verify_cert=False
```

This disables TLS certificate verification for the Aiven MySQL connection. The connection is encrypted but the server identity is not verified, making the connection vulnerable to man-in-the-middle attacks on the database channel.

The frontend (`lib/db.ts` line 20) correctly sets `rejectUnauthorized: true`. The backend does the opposite.

**Fix:** Obtain the Aiven CA certificate and configure:
```python
ssl_ca="/path/to/aiven-ca.pem",
ssl_verify_cert=True
```

---

### 3.3 No Transaction Wrapping for Multi-Step Complaint Submission

```python
# backend/main.py: submit_complaint
complaint_id = execute_query(insert_query, params)        # step 1
execute_query(attach_query, (complaint_id, ...))          # step 2
execute_query(attach_query, (complaint_id, ...))          # step 3
```

Each `execute_query` call opens and closes its own connection. If step 2 fails (PDF upload), step 1 has already committed. The complaint record exists in the database with no receipt attached. If step 3 fails, the receipt is attached but evidence files are missing.

This is a **partial-write consistency failure**. The complaint record is in an unknown valid state.

**Fix:** Wrap all three operations in a single database transaction. If any step fails, roll back the entire submission.

```python
conn = get_db_connection()
try:
    conn.start_transaction()
    cursor.execute(insert_complaint, params)
    complaint_id = cursor.lastrowid
    for f in files:
        cursor.execute(insert_attachment, (...))
    conn.commit()
except Exception:
    conn.rollback()
    raise
finally:
    conn.close()
```

---

### 3.4 `execute_query` Does Not Handle Exceptions on `conn.close()`

```python
# backend/database.py lines 50-63
def execute_query(query, params=(), is_select=False):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    try:
        cursor.execute(query, params)
        if is_select:
            result = cursor.fetchall()
            return result
        else:
            conn.commit()
            return cursor.lastrowid
    finally:
        cursor.close()
        conn.close()
```

If `cursor.execute()` raises an exception, the `finally` block closes the connection but does not call `conn.rollback()`. The uncommitted transaction is returned to the pool in an unknown state. Subsequent pool users may inherit a dirty connection.

**Fix:**
```python
    except Exception:
        conn.rollback()
        raise
    finally:
        cursor.close()
        conn.close()
```

---

### 3.5 Citizen PII Is Stored Unencrypted at Rest

The `complaints` table stores `cin`, `phone`, `email`, and `full_name` in plaintext. These are Moroccan government identity fields. Under CNDP (Commission Nationale de controle de la Protection des Donnees a caractere Personnel) and GDPR-equivalent frameworks, citizen identity data at rest should be encrypted or pseudonymized.

---

## 4. Schema Gap: The docs/ Design Is Not Implemented

The `docs/database_design.md` file describes a well-designed, fully normalized 9-table schema with:
- `citizens` table (separate from complaints)
- `complaint_types` lookup table
- `ministries` lookup table
- `complaint_status_history` audit table
- `platform_analytics_daily` aggregation table
- `newsletter_subscribers` table
- Full indexing strategy
- A Redis caching layer design

**None of this is in `database/schema.sql`.** The production schema is 50 lines. The documented design represents approximately 300 lines of DDL.

This is the most significant finding: **the architecture document exists but is not the deployed architecture.**

For a PFE defense, this gap will be questioned by the jury. The recommendation is to either:
1. Migrate the production database to the documented schema (the correct long-term path), or
2. Clearly label the documentation as a "target architecture" and the current schema as "MVP implementation" with an explicit migration roadmap.

---

## 5. Missing Elements

| Element | Status | Impact |
|---|---|---|
| Migration system (Flyway, Alembic, Liquibase) | Missing | Schema changes are applied manually; no history |
| `updated_at` on mutable tables | Missing | No audit trail for row modifications |
| `complaint_status_history` table | Designed, not built | Admin timeline feature has no data source |
| `citizens` normalization | Designed, not built | PII duplicated per complaint |
| `ministries` and `complaint_types` lookup tables | Designed, not built | Validation is in application code only |
| Database-level ENUM constraints | Missing | Invalid states accepted silently |
| CHECK constraints | Missing | No length/format guards at DB level |
| Transaction wrapping for multi-step writes | Missing | Partial-write failure possible |
| `platform_analytics_daily` | Designed, not built | Stats section reads static strings |
| Database-level views | Missing | No `complaint_full_view` as documented |
| Soft-delete mechanism | Missing | Hard deletes cannot be undone |
| Composite indexes | Missing | No `(ministry, status)` index for dashboard filters |
| CA certificate for backend SSL | Missing | Server identity not verified |

---

## 6. Improvements — Priority Order

### Priority 1 — Immediate (Data Integrity)

1. Change `status VARCHAR(50)` to `ENUM('submitted', 'review', 'resolved')` on `complaints`
2. Change `role VARCHAR(50)` to `ENUM('admin', 'citizen')` on `users`
3. Add `updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` to `complaints`
4. Add `EXPLAIN` to verify that `reference_number` lookups use the UNIQUE index (they should, but confirm)
5. Remove the hardcoded admin INSERT from `schema.sql`
6. Add `conn.rollback()` in the `except` block of `execute_query`

### Priority 2 — Short-Term (Correctness)

7. Wrap complaint submission in a single database transaction
8. Change `father_dob`, `newborn_dob`, `death_date` to `DATE` type in `birth_registrations` and `death_registrations`
9. Add `mime_type VARCHAR(50)` and `file_size_bytes INT` to `complaint_attachments`
10. Escape LIKE wildcards in the admin search handler
11. Configure `ssl_verify_cert=True` with Aiven CA certificate in `database.py`

### Priority 3 — Structural (Full Normalization)

12. Extract `citizens` table, migrate citizen fields from `complaints` to a separate entity
13. Build `ministries` lookup table; add FK on `complaints.ministry_id`
14. Build `complaint_types` lookup table; add FK on `complaints.complaint_type_id`
15. Build `complaint_status_history` to support the admin timeline feature
16. Add composite indexes: `(ministry, status)`, `(status, created_at)`

### Priority 4 — Operational (Production Readiness)

17. Adopt a migration tool (Alembic for Python, or plain versioned SQL files with a runner)
18. Implement a nightly aggregation job feeding `platform_analytics_daily`
19. Add Redis caching layer for tracking lookups (as documented in `docs/database_design.md`)
20. Implement at-rest encryption or pseudonymization for CIN and phone fields

---

## 7. Professional Report — PFE Version

---

# Database Architecture Report
## E-Citizen Portal — Moroccan Complaint Management System
**Platform:** Aiven MySQL (Cloud-hosted) · **ORM:** None (raw parameterized SQL) · **Pool:** mysql.connector / mysql2

---

### 7.1 Architecture Overview

The E-Citizen Portal persists data across two logical sub-systems, each with its own connection layer and schema scope:

| Sub-system | Engine | Connection Layer | Tables |
|---|---|---|---|
| Complaint Management | Aiven MySQL | Python `mysql.connector.pooling` | `users`, `complaints`, `complaint_attachments` |
| Civil Registration | Aiven MySQL | Node.js `mysql2/promise` | `birth_registrations`, `death_registrations` |

Both sub-systems connect to the same Aiven MySQL cluster via a shared `AIVEN_DATABASE` connection URI. Connection pooling is implemented at both layers with a pool size of 5 connections.

---

### 7.2 Entity-Relationship Model (Implemented)

The following ERD represents the schema as deployed in production:

```mermaid
erDiagram
    users {
        int id PK
        varchar full_name
        varchar email
        varchar password_hash
        varchar role
        timestamp created_at
    }

    complaints {
        int id PK
        varchar reference_number
        varchar full_name
        varchar cin
        varchar phone
        varchar email
        varchar complaint_type
        varchar ministry
        text description
        varchar status
        varchar resolution_details
        varchar signatory
        timestamp created_at
    }

    complaint_attachments {
        int id PK
        int complaint_id FK
        varchar file_name
        varchar file_url
        timestamp created_at
    }

    birth_registrations {
        int id PK
        varchar father_fname
        varchar father_lname
        varchar father_dob
        varchar father_cin
        varchar mother_fname
        varchar mother_lname
        varchar mother_dob
        varchar mother_cin
        varchar mother_address
        varchar newborn_fname
        varchar gender
        varchar newborn_dob
        varchar newborn_birthplace
        varchar pdf_url
        timestamp created_at
    }

    death_registrations {
        int id PK
        varchar dtype
        varchar decl_date
        varchar cert_number
        varchar deceased_fname
        varchar deceased_lname
        varchar dgender
        varchar death_date
        varchar death_place
        varchar father_fname
        varchar father_lname
        varchar mother_fname
        varchar mother_lname
        varchar cause_death
        varchar declarant_name
        varchar declarant_cin
        varchar pdf_url
        timestamp created_at
    }

    complaints ||--o{ complaint_attachments : "has"
```

---

### 7.3 Target Architecture ERD (Normalized Design)

The following ERD represents the fully normalized target schema documented in `docs/database_design.md`. This schema resolves all normalization defects identified in the production implementation:

```mermaid
erDiagram
    ministries {
        int id PK
        varchar name_fr
        varchar name_ar
        varchar slug
        boolean is_active
    }

    complaint_types {
        int id PK
        varchar label_fr
        varchar label_ar
        varchar slug
        tinyint sort_order
    }

    users {
        int id PK
        varchar full_name
        varchar email
        varchar password_hash
        enum role
        int ministry_id FK
        boolean is_active
        timestamp last_login_at
        timestamp created_at
    }

    citizens {
        int id PK
        varchar full_name
        varchar cin
        varchar phone
        varchar email
        timestamp created_at
    }

    complaints {
        int id PK
        varchar reference_number
        int citizen_id FK
        int complaint_type_id FK
        int ministry_id FK
        text description
        enum status
        boolean consent_given
        int assigned_agent_id FK
        text admin_note
        varchar resolution_details
        varchar signatory
        timestamp submitted_at
        timestamp resolved_at
        timestamp updated_at
    }

    complaint_attachments {
        int id PK
        int complaint_id FK
        varchar original_filename
        varchar storage_url
        int file_size_bytes
        varchar mime_type
        timestamp uploaded_at
    }

    complaint_status_history {
        int id PK
        int complaint_id FK
        enum old_status
        enum new_status
        int changed_by_user_id FK
        text note
        timestamp changed_at
    }

    newsletter_subscribers {
        int id PK
        varchar email
        enum status
        timestamp subscribed_at
        timestamp unsubscribed_at
    }

    platform_analytics_daily {
        int id PK
        date report_date
        int total_submitted
        int total_resolved
        int total_in_review
        decimal avg_resolution_hours
        timestamp generated_at
    }

    users }o--|| ministries : "belongs_to"
    ministries ||--o{ complaints : "directed_to"
    complaint_types ||--o{ complaints : "categorizes"
    citizens ||--o{ complaints : "files"
    users ||--o{ complaints : "assigned_to"
    complaints ||--o{ complaint_attachments : "has"
    complaints ||--o{ complaint_status_history : "logs"
    users ||--o{ complaint_status_history : "changed_by"
```

---

### 7.4 Normalization Analysis

| Normal Form | Production Status | Target Status |
|---|---|---|
| 1NF — Atomic values, no repeating groups | Partial (dates as VARCHAR in civil registration) | Compliant |
| 2NF — No partial dependencies | Violated (citizen PII in complaints) | Compliant |
| 3NF — No transitive dependencies | Violated (ministry, complaint_type as strings) | Compliant |
| BCNF | Not applicable at current scale | Compliant |

The primary normalization violation is the embedding of citizen identity (`full_name`, `cin`, `phone`, `email`) directly inside the `complaints` table. This creates a one-to-many data duplication where a citizen's identity record is stored once per complaint rather than once per citizen.

---

### 7.5 Indexing Strategy

**Implemented indexes (production):**

| Table | Column | Type |
|---|---|---|
| `users` | `email` | UNIQUE (implicit from DDL) |
| `complaints` | `reference_number` | UNIQUE |
| `complaint_attachments` | `complaint_id` | FK index (MySQL auto-creates) |

**Required indexes (not yet implemented):**

| Table | Columns | Index Type | Justification |
|---|---|---|---|
| `complaints` | `(status)` | INDEX | Admin dashboard status filter — full table scan currently |
| `complaints` | `(ministry)` | INDEX | Ministry filter in admin panel |
| `complaints` | `(ministry, status)` | COMPOSITE INDEX | Combined filter used in every admin query |
| `complaints` | `(created_at DESC)` | INDEX | Default sort order — full scan currently |
| `complaints` | `(email)` | INDEX | Citizen email lookup for ownership verification |
| `complaint_status_history` | `(complaint_id)` | INDEX | Timeline fetch |
| `birth_registrations` | `(father_cin)` | INDEX | Citizen lookup |
| `death_registrations` | `(declarant_cin)` | INDEX | Declarant lookup |

---

### 7.6 Security Assessment

| Control | Status | Detail |
|---|---|---|
| SQL Injection | Mitigated | All queries use parameterized `%s` placeholders via `mysql.connector` |
| LIKE wildcard injection | Vulnerable | `%` and `_` in search_query are not escaped before wrapping in `%...%` |
| Password storage | Secure | bcrypt with `gensalt()` — industry standard |
| Transport encryption | Partial | Frontend: `rejectUnauthorized: true`. Backend: `ssl_verify_cert=False` |
| PII at rest | Unprotected | CIN, phone, email stored in plaintext |
| Admin credential seeding | Insecure | Plaintext placeholder in version-controlled DDL file |
| Connection pool | Compliant | Pool size 5, session reset on return |
| Role enforcement | Application-only | No database-level row security |

---

### 7.7 Data Flow Architecture

```
[Citizen Browser]
      |
      | POST /complaints/submit
      v
[FastAPI Backend — Hugging Face]
      |
      |-- Rate limit check (Upstash Redis)
      |-- Validate reference uniqueness
      |-- INSERT complaints
      |-- INSERT complaint_attachments (Aiven MySQL)
      |-- Upload files (Supabase Storage)
      v
[Aiven MySQL — Source of Truth]

[Citizen Tracks Reference]
      |
      | GET /complaints/track/{ref}
      v
[FastAPI Backend]
      |-- SELECT FROM complaints WHERE reference_number = ?
      v
[Response to Frontend]

[Admin Dashboard]
      |
      | GET /admin/complaints (X-Admin-Token)
      | PUT /admin/complaints/{id}/status (X-Admin-Token)
      v
[FastAPI Backend]
      |-- Verify token via secrets.compare_digest
      |-- SELECT / UPDATE complaints
      v
[Aiven MySQL]
```

---

### 7.8 Migration Roadmap

| Phase | Scope | Effort |
|---|---|---|
| Phase 0 — Immediate fixes | ENUM columns, `updated_at`, index additions, rollback in execute_query | 1 day |
| Phase 1 — Data integrity | Transaction wrapping, LIKE escaping, date column typing, SSL cert | 2 days |
| Phase 2 — Normalization | Extract `citizens`, `ministries`, `complaint_types` tables; migrate data | 3-5 days |
| Phase 3 — Audit trail | Implement `complaint_status_history`; backfill from current status | 2 days |
| Phase 4 — Analytics | `platform_analytics_daily` table; nightly Vercel cron aggregation | 3 days |
| Phase 5 — Operational | Adopt Alembic migration manager; add composite indexes; CA certificate | 2 days |

---

> **PFE Jury Note:** The gap between the documented target schema (`docs/database_design.md`) and the deployed production schema (`database/schema.sql`) reflects the difference between architectural design and MVP delivery. For the defense, present both: the MVP as what is running, and the normalized design as the target architecture with an explicit migration plan. This demonstrates both practical implementation ability and theoretical database design competence.
