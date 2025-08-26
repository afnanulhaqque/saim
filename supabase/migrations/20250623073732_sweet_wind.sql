/*
  # Portfolio Improvements Migration

  1. Changes
    - Add WhatsApp URL to profiles table
    - Update projects table to replace demo_url with app_store_url and play_store_url
    - Ensure all necessary columns exist

  2. Security
    - No changes to existing RLS policies needed
*/

-- Add whatsapp_url column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'whatsapp_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN whatsapp_url TEXT;
  END IF;
END $$;

-- Add x_url column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'x_url'
  ) THEN
    ALTER TABLE profiles ADD COLUMN x_url TEXT;
  END IF;
END $$;

-- Add status column to testimonials if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'testimonials' AND column_name = 'status'
  ) THEN
    ALTER TABLE testimonials ADD COLUMN status text DEFAULT 'approved'::text NOT NULL;
  END IF;
END $$;

-- Add check constraint for testimonials status if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'testimonials' AND constraint_name = 'testimonials_status_check'
  ) THEN
    ALTER TABLE testimonials ADD CONSTRAINT testimonials_status_check 
    CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text])));
  END IF;
END $$;

-- Create index for testimonials status if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_indexes
    WHERE tablename = 'testimonials' AND indexname = 'idx_testimonials_status'
  ) THEN
    CREATE INDEX idx_testimonials_status ON testimonials USING btree (status);
  END IF;
END $$;

-- Add app store and play store URLs to projects table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'app_store_url'
  ) THEN
    ALTER TABLE projects ADD COLUMN app_store_url TEXT;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'projects' AND column_name = 'play_store_url'
  ) THEN
    ALTER TABLE projects ADD COLUMN play_store_url TEXT;
  END IF;
END $$;

-- Update existing demo_url data to app_store_url if demo_url exists and app_store_url is null
UPDATE projects 
SET app_store_url = demo_url 
WHERE demo_url IS NOT NULL 
  AND app_store_url IS NULL 
  AND demo_url != '';

-- Remove demo_url column if it exists (optional - comment out if you want to keep it)
-- DO $$
-- BEGIN
--   IF EXISTS (
--     SELECT 1 FROM information_schema.columns
--     WHERE table_name = 'projects' AND column_name = 'demo_url'
--   ) THEN
--     ALTER TABLE projects DROP COLUMN demo_url;
--   END IF;
-- END $$;