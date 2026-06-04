-- 마이그레이션: 004_add_detail_address
-- 주소 + 상세주소 분리, users 테이블 phone_verified 활용

-- users 테이블에 상세주소 컬럼 추가
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'detail_address') THEN
    ALTER TABLE users ADD COLUMN detail_address TEXT DEFAULT '';
  END IF;
END
$$;

-- manufacturers 테이블에 상세주소 컬럼 추가
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'business_detail_address') THEN
    ALTER TABLE manufacturers ADD COLUMN business_detail_address TEXT DEFAULT '';
  END IF;
END
$$;
