# Database Design — Moroccan E-Citizen Portal
## Aiven MySQL · Production Schema · PFE 2eme Annee EST

---

## Part 1 — Application Analysis

### 1.1 What the Application Is

The E-Citizen Portal is a **public complaint management platform** for Moroccan citizens. Citizens submit administrative complaints against government ministries, receive a reference number, and track the status of their case in real time.

The two surface-level features map to two core database operations:

| Feature | Component | Database Operation |
|---|---|---|
| Submit a complaint | `ComplaintModal.tsx` | INSERT citizen + INSERT complaint + INSERT attachments |
| Track a complaint | `TrackingModal.tsx` | SELECT by reference_number + SELECT status history |

### 1.2 All Data the Application Currently Collects

**Step 1 — Citizen identity (from `ComplaintModal.tsx`):**
- Full name, CIN (Carte d'Identite Nationale), phone, email

**Step 2 — Complaint details:**
- Type: one of 5 categories (Qualite de Service, Retard Administratif, Comportement d'agent, Demande d'information, Autre)
- Ministry: one of 4 ministries (Interior, Sante, Education, Numerique)
- Description: free text

**Step 3 — Attachments + consent:**
- Files (PDF, PNG, JPG) uploaded to Supabase Storage
- Consent checkbox (legal declaration)

**Outcome:**
- Auto-generated reference `CIT-YYYY-NNNN`
- Status lifecycle: `submitted` → `review` → `resolved`

**From `Header.tsx`:**
- A `/login` route exists — agents and admins need authentication

**From `Footer.tsx` (translations):**
- Newsletter subscription email

**From `Stats.tsx`:**
- 4 KPIs displayed: total processed (1.2M+), satisfaction rate (94%), avg response time (< 48h), partner ministries (150+)
- These must come from pre-aggregated database data

### 1.3 Critical Defects in the Current Implementation

| Defect | Impact |
|---|---|
| Complaints saved to `localStorage` only | Data is lost on browser clear; no server-side record; no real tracking |
| No complaint table in the database | The core feature has no persistence layer |
| No status history table | The TrackingModal timeline has no data source |
| No user/agent table | The `/login` route has no backend |
| No attachment metadata table | Supabase files are orphaned — no record of what was uploaded |
| Stats are hardcoded strings | The numbers are fictional; no data pipeline feeds them |

---

## Part 2 — Schema Design Decisions

### Why these tables exist

**`ministries`** — Normalizes the 4 ministry options from the complaint form dropdown. Adding ministry #5 = one SQL INSERT, zero code changes. Bilingual (FR + AR) since the app supports both.

**`complaint_types`** — Same normalization logic for the 5 complaint categories. Slugs allow future URL routing.

**`users`** — Internal staff only. Three roles: `superadmin` (all ministries), `admin` (one ministry), `agent` (processes assigned cases). Ministry scoping is enforced by the `ministry_id` FK — an agent cannot see complaints from another ministry.

**`citizens`** — Public users who submit complaints. Stored separately from `users` (staff). CIN is the UNIQUE key — if the same person submits twice, their identity record is reused, not duplicated.

**`complaints`** — The core table. `reference_number` (`CIT-YYYY-NNNN`) is the public-facing UNIQUE key used for tracking. `assigned_agent_id` is nullable — NULL means the case is in the queue, not yet picked up.

**`complaint_attachments`** — One row per uploaded file. The binary lives in Supabase Storage; this table stores the URL and metadata. Enables audit, deletion, and file listing per complaint.

**`complaint_status_history`** — One row per status change. This is the direct data source for the timeline in `TrackingModal.tsx`. `changed_by_user_id` is NULL for the initial citizen submission (system event).

**`newsletter_subscribers`** — Persists the footer email form. Soft-delete via `status` ENUM — unsubscribes are recorded, not erased.

**`platform_analytics_daily`** — Pre-aggregated daily snapshots. A nightly cron job inserts one row per day. The Stats section reads from this table — no COUNT(*) scans at page-load time.

---

## Part 3 — Entity-Relationship Diagram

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
        timestamp submitted_at
        timestamp resolved_at
        text admin_note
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
        int total_rejected
        decimal avg_resolution_hours
        int active_subscribers
        int cumulative_total_resolved
        timestamp generated_at
    }

    users }o--|| ministries : "belongs_to"
    ministries ||--o{ complaints : "directed_to"
    complaint_types ||--o{ complaints : "categorizes"
    citizens ||--o{ complaints : "files"
    users ||--o{ complaints : "assigned_to"
    complaints ||--o{ complaint_attachments : "has"
    complaints ||--o{ complaint_status_history : "has"
    users ||--o{ complaint_status_history : "changed_by"
```

---

## Part 4 — Indexing Strategy

| Table | Column | Index Type | Reason |
|---|---|---|---|
| `complaints` | `reference_number` | UNIQUE | Primary lookup key in TrackingModal |
| `complaints` | `citizen_id` | INDEX | Citizen complaint history |
| `complaints` | `ministry_id` | INDEX | Ministry dashboard filter |
| `complaints` | `status` | INDEX | Dashboard status filters |
| `complaints` | `submitted_at` | INDEX | Time-series analytics |
| `complaints` | `assigned_agent_id` | INDEX | Agent workload queries |
| `citizens` | `cin` | UNIQUE | Prevents duplicate citizen records |
| `citizens` | `email` | INDEX | Email-based lookups |
| `users` | `email` | UNIQUE | Authentication lookup |
| `complaint_status_history` | `complaint_id` | INDEX | Timeline fetch per complaint |
| `complaint_status_history` | `changed_at` | INDEX | Chronological ordering |
| `complaint_attachments` | `complaint_id` | INDEX | File list per complaint |
| `newsletter_subscribers` | `email` | UNIQUE | Prevent duplicate subscriptions |
| `platform_analytics_daily` | `report_date` | UNIQUE | One snapshot per day |

---

## Part 5 — Data Pipeline (For the PFE Defense)

Present this flow to the jury to demonstrate a full data engineering pipeline:

```
[Citizen Browser]
      |
      | POST /api/complaints/submit
      v
[Next.js API Route]
      |
      |-- UPSERT citizens (on CIN)
      |-- INSERT complaints
      |-- INSERT complaint_status_history (initial: NULL → submitted)
      |-- INSERT complaint_attachments (Supabase URLs)
      |
      |-- SET Redis key: CIT-2026-NNNN → {status, name, ministry} TTL 1h
      v
[Aiven MySQL] ← source of truth

[Citizen Tracks Reference]
      |
      | GET /api/complaints/track?ref=CIT-2026-NNNN
      v
[Next.js API]
      |-- Check Upstash Redis FIRST (cache hit = instant response)
      |-- Cache miss → SELECT FROM complaint_full_view WHERE reference_number = ?
      |              + SELECT FROM complaint_status_history WHERE complaint_id = ?
      v
[TrackingModal.tsx renders the timeline]

[Agent logs in to admin dashboard]
      |-- PUT /api/complaints/:id/status { new_status: 'review' }
      |-- UPDATE complaints SET status = 'review'
      |-- INSERT complaint_status_history (submitted → review)
      |-- INVALIDATE Redis key

[Nightly Vercel Cron — 00:00 UTC]
      |-- Aggregate complaints by date
      |-- Compute AVG(TIMESTAMPDIFF(HOUR, submitted_at, resolved_at))
      |-- UPSERT platform_analytics_daily
      v
[Stats.tsx reads pre-computed row — sub-millisecond]
```

This covers: relational database design, NoSQL caching, object storage integration, and a basic ETL aggregation pipeline.
