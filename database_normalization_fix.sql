-- ===============================================================================
-- E-CITIZEN DATABASE NORMALIZATION SCRIPT
-- Resolves 1NF, 2NF, and 3NF violations identified in the DB Audit.
-- Creates a scalable, fully normalized schema with proper referential integrity.
-- ===============================================================================
use DATABASE default_db
-- 1. SUBJECTS REFERENCE TABLE
-- Resolves monolithic schema issues by extracting the subject text field into a reference table.
CREATE TABLE IF NOT EXISTS subjects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. CITIZENS TABLE
-- Resolves 1NF/2NF violations by removing PII duplication from the complaints table.
-- Groups citizen identity attributes under a single distinct entity.
CREATE TABLE IF NOT EXISTS citizens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cin VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. USERS TABLE (Admins / System Users)
-- Separates administrative access from citizen records.
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. OTP CODES TABLE
-- Tracks verification codes securely.
CREATE TABLE IF NOT EXISTS otp_codes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_code (email, code)
);

-- 5. COMPLAINTS TABLE (Normalized)
-- Removes duplicated citizen PII and direct subject names.
-- Replaces them with Foreign Keys to maintain referential integrity.
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_number VARCHAR(100) UNIQUE NOT NULL,
    citizen_id INT NOT NULL,
    subject_id INT NOT NULL,
    type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    resolution_details TEXT, -- Added resolution_details column
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (citizen_id) REFERENCES citizens(id) ON DELETE RESTRICT,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE RESTRICT
);

-- 6. COMPLAINT ATTACHMENTS TABLE
-- Retains 1-to-many relationship for file uploads.
CREATE TABLE IF NOT EXISTS complaint_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);

-- 7. COMPLAINT STATUS HISTORY TABLE
-- Adds auditability for state transitions, identifying exactly who changed what and when.
CREATE TABLE IF NOT EXISTS complaint_status_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    old_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    changed_by INT, -- References users(id) if changed by admin, or NULL if system/citizen
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (changed_by) REFERENCES users(id) ON DELETE SET NULL
);

-- ===============================================================================
-- DATA MIGRATION STRATEGY (Conceptual)
-- 1. INSERT INTO subjects (name, code) SELECT DISTINCT subject, ... FROM old_complaints;
-- 2. INSERT INTO citizens (cin, email, full_name, phone) SELECT DISTINCT cin, email, full_name, phone FROM old_complaints;
-- 3. INSERT INTO complaints (reference_number, citizen_id, subject_id, ...) 
--    SELECT c.reference_number, cit.id, m.id, ... 
--    FROM old_complaints c 
--    JOIN citizens cit ON c.email = cit.email 
--    JOIN subjects m ON c.subject = m.name;
-- ===============================================================================
