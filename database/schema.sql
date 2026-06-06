-- ============================================================
-- E-CITIZEN PORTAL DB SCHEMA (3NF NORMALIZED)
-- ============================================================

CREATE DATABASE IF NOT EXISTS ecitizen_db;
USE ecitizen_db;

-- 1. Ministries Lookup Table
CREATE TABLE IF NOT EXISTS ministries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name_fr VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    is_active TINYINT(1) DEFAULT 1
);

-- 2. Complaint Categories Lookup Table
CREATE TABLE IF NOT EXISTS complaint_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    label_fr VARCHAR(255) NOT NULL,
    label_ar VARCHAR(255) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    sort_order INT DEFAULT 0
);

-- 3. Users Table (Staff: Admins and Agents)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('superadmin', 'admin', 'agent') DEFAULT 'agent',
    family_name VARCHAR(255) NULL,
    ministry_id INT NULL,
    is_active TINYINT(1) DEFAULT 1,
    last_login_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ministry_id) REFERENCES ministries(id) ON DELETE SET NULL
);

-- 4. Citizens Table (Normalized to prevent data redundancy and anomalies)
CREATE TABLE IF NOT EXISTS citizens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    cin VARCHAR(50) NOT NULL UNIQUE,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Complaints Table (Fully normalized)
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_number VARCHAR(50) NOT NULL UNIQUE,
    citizen_id INT NOT NULL,
    complaint_type_id INT NOT NULL,
    ministry_id INT NOT NULL,
    description TEXT NOT NULL,
    status ENUM('submitted', 'review', 'resolved') DEFAULT 'submitted',
    consent_given TINYINT(1) DEFAULT 0,
    assigned_agent_id INT NULL,
    admin_note TEXT NULL,
    resolution_details TEXT NULL,
    signatory VARCHAR(255) NULL,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE CASCADE,
    FOREIGN KEY (complaint_type_id) REFERENCES complaint_types(id) ON DELETE RESTRICT,
    FOREIGN KEY (ministry_id) REFERENCES ministries(id) ON DELETE RESTRICT,
    FOREIGN KEY (assigned_agent_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 6. Complaint Attachments Table
CREATE TABLE IF NOT EXISTS complaint_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    storage_url VARCHAR(1000) NOT NULL,
    file_size_bytes INT NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);

-- 7. Complaint Lifecycle/Audit Trail Table
CREATE TABLE IF NOT EXISTS complaint_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    old_status ENUM('submitted', 'review', 'resolved') NULL,
    new_status ENUM('submitted', 'review', 'resolved') NOT NULL,
    changed_by_user_id INT NULL,
    note TEXT NULL,
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by_user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 8. Newsletter Subscribers Table
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    status ENUM('active', 'unsubscribed') DEFAULT 'active',
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMP NULL
);

-- 9. Daily Pre-aggregated Analytics Snapshots
CREATE TABLE IF NOT EXISTS platform_analytics_daily (
    id INT AUTO_INCREMENT PRIMARY KEY,
    report_date DATE NOT NULL UNIQUE,
    total_submitted INT DEFAULT 0,
    total_resolved INT DEFAULT 0,
    total_in_review INT DEFAULT 0,
    avg_resolution_hours DECIMAL(5,2) DEFAULT 0.00,
    active_subscribers INT DEFAULT 0,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);