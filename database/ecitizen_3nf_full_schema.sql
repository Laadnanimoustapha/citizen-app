-- ============================================================
-- E-CITIZEN PORTAL - COMPLETE 3NF MYSQL SCHEMA
-- Target: MySQL 8.x / Aiven MySQL
--
-- This schema is normalized for the full application:
-- auth, Google OAuth, citizens, complaints, attachments,
-- tracking, admin status workflow, email/OTP logs, newsletter,
-- and analytics.
--
-- IMPORTANT:
-- The current FastAPI backend uses legacy flat complaint columns
-- such as complaints.full_name, complaints.cin, file_name, file_url.
-- This 3NF schema replaces those with foreign keys and lookup tables.
-- Backend queries must be updated to use the views or joins below.
-- ============================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE DATABASE IF NOT EXISTS ecitizen_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ecitizen_db;

SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS v_backend_complaint_attachments;
DROP VIEW IF EXISTS v_backend_complaints_flat;
DROP VIEW IF EXISTS v_public_complaint_tracking;

DROP TRIGGER IF EXISTS trg_complaints_before_insert;
DROP TRIGGER IF EXISTS trg_complaints_before_update;
DROP TRIGGER IF EXISTS trg_complaints_after_insert;
DROP TRIGGER IF EXISTS trg_complaints_after_update;

DROP TABLE IF EXISTS notification_log;
DROP TABLE IF EXISTS admin_activity_log;
DROP TABLE IF EXISTS platform_analytics_daily;
DROP TABLE IF EXISTS newsletter_subscribers;
DROP TABLE IF EXISTS email_verification_codes;
DROP TABLE IF EXISTS oauth_accounts;
DROP TABLE IF EXISTS complaint_status_history;
DROP TABLE IF EXISTS complaint_attachments;
DROP TABLE IF EXISTS complaints;
DROP TABLE IF EXISTS citizens;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS complaint_subjects;
DROP TABLE IF EXISTS complaint_types;
DROP TABLE IF EXISTS ministries;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- 1. Lookup tables
-- ============================================================

CREATE TABLE ministries (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name_fr VARCHAR(255) NOT NULL,
  name_ar VARCHAR(255) NOT NULL,
  slug VARCHAR(120) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_ministries_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_types (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(120) NOT NULL,
  legacy_value VARCHAR(255) NULL,
  label_fr VARCHAR(255) NOT NULL,
  label_ar VARCHAR(255) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_complaint_types_slug (slug),
  UNIQUE KEY uq_complaint_types_legacy_value (legacy_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_subjects (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  default_ministry_id INT UNSIGNED NULL,
  slug VARCHAR(120) NOT NULL,
  label_fr VARCHAR(255) NOT NULL,
  label_ar VARCHAR(255) NOT NULL,
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_complaint_subjects_slug (slug),
  KEY idx_complaint_subjects_default_ministry (default_ministry_id),
  CONSTRAINT fk_subject_default_ministry
    FOREIGN KEY (default_ministry_id) REFERENCES ministries(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. Authentication and identity
-- ============================================================

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NULL,
  role ENUM('citizen', 'agent', 'admin', 'superadmin') NOT NULL DEFAULT 'citizen',
  ministry_id INT UNSIGNED NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  email_verified_at TIMESTAMP NULL,
  last_login_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role),
  KEY idx_users_ministry (ministry_id),
  CONSTRAINT fk_users_ministry
    FOREIGN KEY (ministry_id) REFERENCES ministries(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_users_staff_ministry
    CHECK (
      role IN ('admin', 'agent', 'superadmin')
      OR ministry_id IS NULL
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE citizens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  full_name VARCHAR(255) NOT NULL,
  cin VARCHAR(50) NOT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_citizens_user_id (user_id),
  UNIQUE KEY uq_citizens_cin (cin),
  KEY idx_citizens_email (email),
  CONSTRAINT fk_citizens_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE oauth_accounts (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  provider ENUM('google') NOT NULL,
  provider_account_id VARCHAR(255) NULL,
  provider_email VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_oauth_provider_account (provider, provider_account_id),
  UNIQUE KEY uq_oauth_provider_email (provider, provider_email),
  KEY idx_oauth_user (user_id),
  CONSTRAINT fk_oauth_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE email_verification_codes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NULL,
  email VARCHAR(255) NOT NULL,
  purpose ENUM('signup', 'google_login', 'password_reset') NOT NULL,
  code_hash CHAR(64) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  consumed_at TIMESTAMP NULL,
  failed_attempts INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_verification_email_purpose (email, purpose),
  KEY idx_verification_expires_at (expires_at),
  KEY idx_verification_user (user_id),
  CONSTRAINT fk_verification_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. Complaint workflow
-- ============================================================

CREATE TABLE complaints (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_number VARCHAR(50) NOT NULL,
  citizen_id BIGINT UNSIGNED NOT NULL,
  complaint_type_id INT UNSIGNED NOT NULL,
  subject_id INT UNSIGNED NOT NULL,
  ministry_id INT UNSIGNED NULL,
  description TEXT NOT NULL,
  status ENUM('submitted', 'review', 'resolved') NOT NULL DEFAULT 'submitted',
  consent_given TINYINT(1) NOT NULL DEFAULT 1,
  created_by_user_id BIGINT UNSIGNED NULL,
  assigned_agent_id BIGINT UNSIGNED NULL,
  last_status_changed_by_user_id BIGINT UNSIGNED NULL,
  admin_note TEXT NULL,
  resolution_details TEXT NULL,
  signatory VARCHAR(255) NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_complaints_reference (reference_number),
  KEY idx_complaints_citizen (citizen_id),
  KEY idx_complaints_type (complaint_type_id),
  KEY idx_complaints_subject (subject_id),
  KEY idx_complaints_ministry_status (ministry_id, status),
  KEY idx_complaints_status_submitted_at (status, submitted_at),
  KEY idx_complaints_assigned_agent (assigned_agent_id),
  FULLTEXT KEY ft_complaints_description (description),
  CONSTRAINT fk_complaints_citizen
    FOREIGN KEY (citizen_id) REFERENCES citizens(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_complaints_type
    FOREIGN KEY (complaint_type_id) REFERENCES complaint_types(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_complaints_subject
    FOREIGN KEY (subject_id) REFERENCES complaint_subjects(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_complaints_ministry
    FOREIGN KEY (ministry_id) REFERENCES ministries(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaints_created_by
    FOREIGN KEY (created_by_user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaints_assigned_agent
    FOREIGN KEY (assigned_agent_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_complaints_status_changed_by
    FOREIGN KEY (last_status_changed_by_user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT chk_complaints_description_len
    CHECK (CHAR_LENGTH(description) BETWEEN 10 AND 5000)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_attachments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  complaint_id BIGINT UNSIGNED NOT NULL,
  attachment_type ENUM('evidence', 'receipt', 'resolution') NOT NULL DEFAULT 'evidence',
  original_filename VARCHAR(255) NOT NULL,
  storage_url VARCHAR(1000) NOT NULL,
  file_size_bytes BIGINT UNSIGNED NULL,
  mime_type VARCHAR(100) NULL,
  uploaded_by_user_id BIGINT UNSIGNED NULL,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_attachments_complaint (complaint_id),
  KEY idx_attachments_type (attachment_type),
  KEY idx_attachments_uploaded_by (uploaded_by_user_id),
  CONSTRAINT fk_attachments_complaint
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_attachments_uploaded_by
    FOREIGN KEY (uploaded_by_user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE complaint_status_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  complaint_id BIGINT UNSIGNED NOT NULL,
  old_status ENUM('submitted', 'review', 'resolved') NULL,
  new_status ENUM('submitted', 'review', 'resolved') NOT NULL,
  changed_by_user_id BIGINT UNSIGNED NULL,
  note TEXT NULL,
  changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_status_history_complaint_changed (complaint_id, changed_at),
  KEY idx_status_history_changed_by (changed_by_user_id),
  CONSTRAINT fk_status_history_complaint
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_status_history_changed_by
    FOREIGN KEY (changed_by_user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. Communication, audit, newsletter, analytics
-- ============================================================

CREATE TABLE notification_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  complaint_id BIGINT UNSIGNED NULL,
  user_id BIGINT UNSIGNED NULL,
  recipient_email VARCHAR(255) NOT NULL,
  notification_type ENUM(
    'signup_code',
    'google_code',
    'complaint_confirmation',
    'status_review',
    'status_resolved',
    'password_reset'
  ) NOT NULL,
  subject VARCHAR(255) NOT NULL,
  provider VARCHAR(80) NULL,
  provider_message_id VARCHAR(255) NULL,
  status ENUM('queued', 'sent', 'failed') NOT NULL DEFAULT 'queued',
  error_message TEXT NULL,
  sent_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_notification_complaint (complaint_id),
  KEY idx_notification_user (user_id),
  KEY idx_notification_recipient (recipient_email),
  KEY idx_notification_type_status (notification_type, status),
  CONSTRAINT fk_notification_complaint
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_notification_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE admin_activity_log (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_user_id BIGINT UNSIGNED NULL,
  complaint_id BIGINT UNSIGNED NULL,
  action VARCHAR(120) NOT NULL,
  details JSON NULL,
  ip_address VARCHAR(45) NULL,
  user_agent VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_admin_activity_actor (actor_user_id),
  KEY idx_admin_activity_complaint (complaint_id),
  KEY idx_admin_activity_action_time (action, created_at),
  CONSTRAINT fk_admin_activity_actor
    FOREIGN KEY (actor_user_id) REFERENCES users(id)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_admin_activity_complaint
    FOREIGN KEY (complaint_id) REFERENCES complaints(id)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE newsletter_subscribers (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) NOT NULL,
  status ENUM('active', 'unsubscribed') NOT NULL DEFAULT 'active',
  subscribed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  unsubscribed_at TIMESTAMP NULL,
  UNIQUE KEY uq_newsletter_email (email),
  KEY idx_newsletter_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE platform_analytics_daily (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_date DATE NOT NULL,
  total_submitted INT UNSIGNED NOT NULL DEFAULT 0,
  total_resolved INT UNSIGNED NOT NULL DEFAULT 0,
  total_in_review INT UNSIGNED NOT NULL DEFAULT 0,
  total_active_users INT UNSIGNED NOT NULL DEFAULT 0,
  avg_resolution_hours DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  active_subscribers INT UNSIGNED NOT NULL DEFAULT 0,
  generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_analytics_report_date (report_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. Triggers
-- ============================================================

DELIMITER $$

CREATE TRIGGER trg_complaints_before_insert
BEFORE INSERT ON complaints
FOR EACH ROW
BEGIN
  IF NEW.status = 'resolved' AND NEW.resolved_at IS NULL THEN
    SET NEW.resolved_at = CURRENT_TIMESTAMP;
  END IF;

  IF NEW.ministry_id IS NULL THEN
    SELECT default_ministry_id
      INTO NEW.ministry_id
      FROM complaint_subjects
      WHERE id = NEW.subject_id
      LIMIT 1;
  END IF;
END$$

CREATE TRIGGER trg_complaints_before_update
BEFORE UPDATE ON complaints
FOR EACH ROW
BEGIN
  IF NEW.status = 'resolved'
     AND OLD.status <> 'resolved'
     AND NEW.resolved_at IS NULL THEN
    SET NEW.resolved_at = CURRENT_TIMESTAMP;
  END IF;
END$$

CREATE TRIGGER trg_complaints_after_insert
AFTER INSERT ON complaints
FOR EACH ROW
BEGIN
  INSERT INTO complaint_status_history (
    complaint_id,
    old_status,
    new_status,
    changed_by_user_id,
    note
  ) VALUES (
    NEW.id,
    NULL,
    NEW.status,
    NEW.created_by_user_id,
    'Complaint submitted'
  );
END$$

CREATE TRIGGER trg_complaints_after_update
AFTER UPDATE ON complaints
FOR EACH ROW
BEGIN
  IF OLD.status <> NEW.status THEN
    INSERT INTO complaint_status_history (
      complaint_id,
      old_status,
      new_status,
      changed_by_user_id,
      note
    ) VALUES (
      NEW.id,
      OLD.status,
      NEW.status,
      NEW.last_status_changed_by_user_id,
      NEW.admin_note
    );
  END IF;
END$$

DELIMITER ;

-- ============================================================
-- 6. Compatibility views for updating the current backend
-- ============================================================

CREATE VIEW v_backend_complaints_flat AS
SELECT
  c.id,
  c.reference_number,
  ci.full_name,
  ci.cin,
  ci.phone,
  ci.email,
  ct.label_fr AS complaint_type,
  ct.slug AS complaint_type_slug,
  cs.slug AS subject,
  cs.label_fr AS subject_label,
  m.slug AS ministry_slug,
  m.name_fr AS ministry,
  c.description,
  c.status,
  c.submitted_at AS created_at,
  c.updated_at,
  c.resolved_at,
  c.resolution_details,
  c.signatory
FROM complaints c
JOIN citizens ci ON ci.id = c.citizen_id
JOIN complaint_types ct ON ct.id = c.complaint_type_id
JOIN complaint_subjects cs ON cs.id = c.subject_id
LEFT JOIN ministries m ON m.id = c.ministry_id;

CREATE VIEW v_public_complaint_tracking AS
SELECT
  id,
  reference_number,
  full_name,
  email,
  complaint_type,
  subject,
  description,
  status,
  created_at
FROM v_backend_complaints_flat;

CREATE VIEW v_backend_complaint_attachments AS
SELECT
  id,
  complaint_id,
  original_filename AS file_name,
  storage_url AS file_url,
  attachment_type,
  uploaded_at
FROM complaint_attachments;

-- ============================================================
-- 7. Seed lookup data
-- ============================================================

INSERT INTO ministries (id, slug, name_fr, name_ar, is_active) VALUES
  (1, 'interior', 'Ministere de l''Interieur', 'وزارة الداخلية', 1),
  (2, 'health', 'Ministere de la Sante et de la Protection Sociale', 'وزارة الصحة والحماية الاجتماعية', 1),
  (3, 'education', 'Ministere de l''Education Nationale', 'وزارة التربية الوطنية', 1),
  (4, 'equipment_transport', 'Ministere de l''Equipement et du Transport', 'وزارة التجهيز والنقل', 1),
  (5, 'digital_transition', 'Ministere de la Transition Numerique', 'وزارة الانتقال الرقمي', 1),
  (6, 'economy_finance', 'Ministere de l''Economie et des Finances', 'وزارة الاقتصاد والمالية', 1),
  (7, 'housing_urbanism', 'Ministere de l''Amenagement et de l''Urbanisme', 'وزارة إعداد التراب الوطني والتعمير', 1),
  (8, 'energy_water_environment', 'Ministere de l''Energie, de l''Eau et de l''Environnement', 'وزارة الطاقة والماء والبيئة', 1);

INSERT INTO complaint_types (id, slug, legacy_value, label_fr, label_ar, sort_order, is_active) VALUES
  (1, 'service_quality', 'Service Qualite', 'Qualite de service', 'جودة الخدمة', 10, 1),
  (2, 'administrative_delay', 'Retard Administratif', 'Retard administratif', 'تأخر إداري', 20, 1),
  (3, 'agent_behavior', 'Comportement Agent', 'Comportement d''un agent', 'سلوك موظف', 30, 1),
  (4, 'information_request', 'Demande d''information', 'Demande d''information', 'طلب معلومات', 40, 1),
  (5, 'other', 'Autre', 'Autre', 'أخرى', 50, 1);

INSERT INTO complaint_subjects (id, slug, label_fr, label_ar, default_ministry_id, sort_order, is_active) VALUES
  (1, 'health', 'Sante', 'الصحة', 2, 10, 1),
  (2, 'safety', 'Securite publique', 'الأمن العام', 1, 20, 1),
  (3, 'education', 'Education et enseignement', 'التعليم والتدريس', 3, 30, 1),
  (4, 'infrastructure', 'Infrastructures et routes', 'البنية التحتية والطرق', 4, 40, 1),
  (5, 'environment', 'Environnement et proprete', 'البيئة والنظافة', 8, 50, 1),
  (6, 'transport', 'Transport et mobilite', 'النقل والتنقل', 4, 60, 1),
  (7, 'social', 'Services sociaux', 'الخدمات الاجتماعية', 1, 70, 1),
  (8, 'economy', 'Economie et emploi', 'الاقتصاد والتشغيل', 6, 80, 1),
  (9, 'urban', 'Urbanisme et logement', 'التعمير والسكن', 7, 90, 1),
  (10, 'water', 'Eau et electricite', 'الماء والكهرباء', 8, 100, 1),
  (11, 'consumer', 'Droits des consommateurs', 'حقوق المستهلك', 6, 110, 1),
  (12, 'admin', 'Administration publique', 'الإدارة العامة', 1, 120, 1);

-- ============================================================
-- 8. Optional bootstrap admin
-- ============================================================
-- The backend expects bcrypt hashes.
-- Generate a bcrypt hash for your password, then run an INSERT like:
--
-- INSERT INTO users (
--   full_name, email, password_hash, role, ministry_id, is_active, email_verified_at
-- ) VALUES (
--   'System Administrator',
--   'admin@example.com',
--   '$2b$12$REPLACE_WITH_YOUR_BCRYPT_HASH',
--   'admin',
--   1,
--   1,
--   CURRENT_TIMESTAMP
-- );

-- ============================================================
-- End of schema
-- ============================================================
