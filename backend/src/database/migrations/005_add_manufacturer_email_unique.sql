-- 마이그레이션: 005_add_manufacturer_email_unique.sql
-- manufacturers 테이블 company_email UNIQUE 제약조건 추가 (users.email은 이미 UNIQUE)

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'manufacturers_company_email_key'
    AND conrelid = 'manufacturers'::regclass
  ) THEN
    ALTER TABLE manufacturers ADD CONSTRAINT manufacturers_company_email_key UNIQUE (company_email);
  END IF;
END $$;
