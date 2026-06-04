-- Migration: Removing ministry and replacing with subject
-- This script updates the database schema to reflect the transition from ministries to subjects

-- 1. Drop the ministries lookup table if it was created
DROP TABLE IF EXISTS ministries;

-- 2. Drop any foreign key constraints related to ministry_id in complaints (if they exist)
-- Replace 'fk_complaints_ministry' with the actual constraint name if applicable
-- ALTER TABLE complaints DROP FOREIGN KEY fk_complaints_ministry;

-- 3. Add the new 'subject' column to complaints
ALTER TABLE complaints ADD COLUMN subject VARCHAR(255) NOT NULL DEFAULT 'general' AFTER complaint_type;

-- 4. Migrate data from ministry to subject (if you want to keep the old data mapped)
-- UPDATE complaints SET subject = ministry;

-- 5. Drop the old 'ministry' column and 'ministry_id' (commented out if they don't exist)
ALTER TABLE complaints DROP COLUMN ministry;
-- ALTER TABLE complaints DROP COLUMN ministry_id;

-- 6. If you have an index on ministry, drop it and create one for subject
-- DROP INDEX IF EXISTS idx_complaints_ministry ON complaints;
-- CREATE INDEX idx_complaints_subject ON complaints(subject, status);

-- 7. Update users table if they had a ministry_id
-- ALTER TABLE users DROP FOREIGN KEY fk_users_ministry;
-- ALTER TABLE users DROP COLUMN IF EXISTS ministry_id;
