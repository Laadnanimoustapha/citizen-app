-- ============================================================
-- BASIC MYSQL SCHEMA FOR E-CITIZEN PORTAL
-- ============================================================

CREATE DATABASE IF NOT EXISTS ecitizen_db;
USE ecitizen_db;

-- 1. Users table (for admin/agent login)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- Insert a default admin user
INSERT INTO users (full_name, email, password_hash, role) 
VALUES ('LAADNANI', 'mostaphaladni3@gmail.com', 'hashed_password_here', 'admin');

-- 2. Complaints table (stores all citizen and complaint data together for simplicity)
CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    reference_number VARCHAR(50) NOT NULL UNIQUE,
    
    -- Citizen Info
    full_name VARCHAR(255) NOT NULL,
    cin VARCHAR(50) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL,
    
    -- Complaint Info
    complaint_type VARCHAR(255) NOT NULL,
    ministry VARCHAR(255) NOT NULL,
    description TEXT NOT NULL, -- VARCHAR(255) is limited to 255 characters
    
    -- Status and Tracking
    status VARCHAR(50) DEFAULT 'submitted', -- 'submitted', 'review', 'resolved'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Attachments table (for files uploaded with a complaint)
CREATE TABLE IF NOT EXISTS complaint_attachments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    complaint_id INT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE
);