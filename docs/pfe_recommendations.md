# PFE Recommendations - E-Citizen Data Engineering Roadmap

This document is based on the current codebase, not only on environment variables. The project is already more than a simple showcase website: it has a real complaint workflow, authentication, storage, email notifications, PDF generation, a FastAPI backend, and a managed relational database.

## 1. Current Architecture Observed in the Code

### Frontend and API gateway

- **Next.js 14 / React / TypeScript** is used for the public portal, login page, tracking page, and admin dashboard.
- **Next.js API routes** act as a gateway between the browser and the FastAPI backend.
- The public interface supports **French and Arabic** through `lib/translations.ts`.
- The user journeys currently implemented are:
  - citizen registration with email verification code;
  - login by email/password;
  - Google OAuth login;
  - complaint submission;
  - complaint tracking by reference number;
  - admin complaint search, filtering, status update, attachments preview, CSV export, and simple analytics.

### Backend services

- **FastAPI** in `backend/main.py` exposes the operational API:
  - `/auth/login`
  - `/auth/register`
  - `/complaints/submit`
  - `/complaints/track/{ref}`
  - `/admin/stats`
  - `/admin/complaints`
  - `/admin/complaints/{id}/attachments`
  - `/admin/complaints/{id}/status`
  - `/admin/complaints/{id}/resolution-pdf`
  - `/internal/complaints/{ref}`
- **Aiven MySQL** is the main source of truth for users, complaints, and attachment metadata.
- **Supabase Storage** stores uploaded files, generated complaint receipts, and resolution PDFs.
- **Upstash Redis REST API** is used for complaint submission rate limiting by client IP.
- **Gmail SMTP / Nodemailer** is used for transactional emails.
- **PDF generation** is handled in the Next.js layer through `@react-pdf/renderer`.

### Current data flow

```text
Citizen Browser
  |
  | submit complaint
  v
Next.js API route: /api/complaints/submit
  |
  | validates citizen session
  | generates reference number
  | generates complaint receipt PDF
  v
FastAPI: /complaints/submit
  |
  | applies Redis rate limit
  | inserts complaint into Aiven MySQL
  | uploads receipt and attachments to Supabase
  | inserts attachment metadata
  v
Next.js sends confirmation email with PDF receipt
```

For admin processing:

```text
Admin Dashboard
  |
  | update complaint status
  v
Next.js API route
  |
  v
FastAPI updates Aiven MySQL
  |
  v
Next.js sends status or resolution email
  |
  | if resolved: generates resolution PDF and uploads it through FastAPI
  v
Citizen can download decision PDF after email/CIN verification
```

## 2. Data Engineering Value Already Present

The project already demonstrates several data engineering concepts:

- **Relational persistence:** MySQL stores structured operational data.
- **Object storage:** Supabase stores binary files separately from the database.
- **Polyglot persistence:** MySQL, Redis, and Supabase are each used for a different data need.
- **API-based ingestion:** complaint submissions are ingested through structured API contracts.
- **Operational analytics:** the admin dashboard computes complaint totals and status distribution.
- **Security-aware access:** signed server-side sessions, Google OAuth state validation, PDF access verification by email/CIN, and backend internal token checks.
- **Document pipeline:** generated PDFs become part of the complaint record and are stored as retrievable assets.

This is a strong foundation for a DUT Data Engineering PFE. The next improvements should make the data pipeline more explicit, auditable, and analyzable.

## 3. Important Gaps to Fix Before the Defense

### 3.1 Normalize the database model

The current `complaints` table stores citizen identity, complaint details, and status in one table. This works, but it is limited for reporting and auditing.

Recommended schema evolution:

- `citizens`: one row per citizen, keyed by CIN or email.
- `ministries`: official ministry reference table.
- `complaint_types`: official complaint category table.
- `complaints`: core complaint record with foreign keys.
- `complaint_attachments`: file metadata.
- `complaint_status_history`: every status transition with timestamp, actor, and note.
- `platform_analytics_daily`: pre-computed daily metrics for dashboards.

This upgrade will let you explain the project as a real information system instead of a single-table prototype.

### 3.2 Add a status history table

Right now, a complaint only has its current status. For an administrative platform, this is not enough.

Add a `complaint_status_history` table and insert a row when:

- a complaint is submitted;
- an admin moves it to `review`;
- an admin marks it as `resolved`;
- a resolution note or signatory is changed.

Academic value:

- audit trail;
- temporal data modeling;
- traceability;
- better tracking timeline;
- historical reporting.

### 3.3 Strengthen analytics

The admin dashboard already has useful operational numbers, but they are still basic.

Recommended analytics:

- complaints by day/week/month;
- complaints by ministry;
- complaints by type;
- average resolution time;
- percentage resolved within SLA;
- top delayed ministries or categories;
- number of attachments per complaint;
- conversion rate from submitted to resolved.

For performance and data engineering quality, store daily aggregates in `platform_analytics_daily` instead of recomputing everything on every page load.

### 3.4 Improve secrets and environment hygiene

The code currently has fallback local secrets and a fallback Hugging Face token string pattern. For a defense, explain that these should be removed before production.

Recommended actions:

- require `AUTH_SESSION_SECRET` in production;
- require `HF_READ_TKEN` or rename it to `HF_READ_TOKEN` consistently;
- remove token fallbacks from source code;
- use role-based protection on all admin API routes, not only the client page;
- avoid debug routes such as `/api/debug/email` in production.

## 4. Best Next Features for a Strong Data Engineering PFE

### Priority 1 - Audit and analytics pipeline

Implement a proper pipeline:

```text
Operational MySQL tables
  |
  | scheduled aggregation job
  v
platform_analytics_daily
  |
  v
Admin analytics dashboard
```

Add a scheduled job that calculates daily metrics:

- total submitted;
- total resolved;
- total in review;
- average resolution time;
- resolution rate;
- complaint volume by ministry;
- complaint volume by category.

This is the most realistic and defensible data engineering enhancement.

### Priority 2 - Redis caching beyond rate limiting

Redis is currently used for rate limiting, which is good. To show stronger NoSQL use, add caching for read-heavy endpoints:

- cache `/complaints/track/{ref}` for a short TTL;
- cache admin stats for 30-60 seconds;
- invalidate complaint cache when status changes.

Example flow:

```text
GET /complaints/track/CIT-2026-1234
  |
  | check Redis cache
  | cache hit -> return immediately
  | cache miss -> query MySQL -> save to Redis -> return
```

### Priority 3 - Machine learning or data mining

Do not present Hugging Face as an implemented ML feature unless you add real code for it. The current codebase does not show an active Hugging Face model integration for complaint analysis.

Recommended ML feature:

- export historical complaints from MySQL;
- clean the text with Python and Pandas;
- train a simple classifier or clustering model;
- predict complaint category, priority, or expected resolution delay;
- expose the model through FastAPI.

Possible models:

- TF-IDF + Logistic Regression for complaint type prediction;
- K-Means clustering for similar complaint groups;
- Random Forest or Gradient Boosting for delay prediction;
- sentiment/urgency scoring for admin prioritization.

### Priority 4 - Background jobs

Some tasks are currently synchronous from the user perspective:

- PDF generation;
- email sending;
- file upload;
- status notification.

For the current scale, the best upgrade is **Redis + Celery** or **FastAPI BackgroundTasks**, not Kafka.

Recommended approach:

- use FastAPI BackgroundTasks for a simple PFE implementation;
- use Celery + Redis if you want a more professional queue;
- reserve Kafka for the report as a future scalability option.

## 5. Kafka Recommendation

Kafka is valuable, but it is not the best immediate implementation target for this project.

Use Kafka in the PFE report as a future architecture for national-scale event streaming:

```text
Complaint submitted
  |
  v
Kafka topic: complaint-submitted
  |
  |--> notification consumer
  |--> analytics consumer
  |--> audit consumer
  |--> ministry integration consumer
```

Do not make Kafka the next mandatory feature unless you have enough time to deploy, secure, test, and explain it properly. A lighter background queue gives more practical value with less operational risk.

## 6. Recommended PFE Roadmap

### Week 1 - Data model hardening

- Add normalized reference tables.
- Add `complaint_status_history`.
- Add indexes on `reference_number`, `status`, `ministry`, and `created_at`.
- Update FastAPI inserts and status updates to write history rows.

### Week 2 - Analytics foundation

- Add daily aggregation SQL.
- Add `platform_analytics_daily`.
- Build admin charts for trends, ministries, categories, and resolution rate.
- Add CSV export based on server-side filtered data.

### Week 3 - Redis optimization

- Cache public tracking results.
- Cache admin stats briefly.
- Add cache invalidation after status updates.
- Document Redis as both rate limiter and NoSQL cache.

### Week 4 - ML prototype

- Export complaint dataset.
- Build a Python notebook or script with Pandas and Scikit-learn.
- Train a simple model.
- Expose prediction through FastAPI.
- Show model results in the admin dashboard.

### Week 5 - Security and production readiness

- Protect admin API routes server-side.
- Remove hardcoded fallback secrets.
- Add environment variable checklist.
- Add basic backend tests for complaint submit, track, and status update.
- Prepare architecture diagrams.

## 7. Final Positioning for the Defense

Present the project as:

> A Moroccan E-Citizen complaint management platform with a cloud data architecture: Next.js for the citizen and admin interfaces, FastAPI for backend processing, Aiven MySQL as the operational database, Supabase for document storage, Redis for rate limiting and caching, and a planned analytics/ML layer for decision support.

The strongest PFE story is not "we used many tools." It is:

1. data is ingested from citizens through controlled forms;
2. data is validated and persisted in a relational model;
3. documents are generated and stored in object storage;
4. status changes are tracked for auditability;
5. Redis improves reliability and performance;
6. analytics transform operational records into decision-making dashboards;
7. ML can help classify, prioritize, or predict complaint processing time.

That framing matches the current code and gives you a realistic path to a strong data engineering defense.
