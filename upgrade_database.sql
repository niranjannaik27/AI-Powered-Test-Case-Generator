-- SQL Query to upgrade database schema
-- Run this in the Supabase SQL Editor

-- 1. Create document_uploads table
CREATE TABLE IF NOT EXISTS document_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  filename TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Clear existing data to start fresh
TRUNCATE TABLE generated_test_cases;

-- 3. Alter generated_test_cases to add upload_id column and foreign key
ALTER TABLE generated_test_cases 
ADD COLUMN IF NOT EXISTS upload_id UUID;

-- Add Foreign Key constraint with ON DELETE CASCADE
ALTER TABLE generated_test_cases
ADD CONSTRAINT fk_document_upload
FOREIGN KEY (upload_id) 
REFERENCES document_uploads(id)
ON DELETE CASCADE;

-- 4. Create index on upload_id
CREATE INDEX IF NOT EXISTS idx_generated_test_cases_upload_id ON generated_test_cases(upload_id);
