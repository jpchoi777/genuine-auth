-- 마이그레이션: 002_update_users_manufacturers
-- 회원가입 필드 확장 (2026-05-26)

-- ========================================
-- 1. users 테이블에 새 필드 추가 (소비자 전용)
-- ========================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'birth_date') THEN
    ALTER TABLE users ADD COLUMN birth_date DATE;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'address') THEN
    ALTER TABLE users ADD COLUMN address TEXT;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'phone_verified') THEN
    ALTER TABLE users ADD COLUMN phone_verified BOOLEAN DEFAULT false;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'company_email') THEN
    ALTER TABLE users ADD COLUMN company_email VARCHAR(255);
    COMMENT ON COLUMN users.company_email IS '제조사 사업자 메일';
  END IF;
END
$$;

-- ========================================
-- 2. manufacturers 테이블 컬럼명 변경 (기존 → 새 이름)
-- ========================================
DO $$
BEGIN
  -- address → business_address
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'address')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'business_address') THEN
    ALTER TABLE manufacturers RENAME COLUMN address TO business_address;
  END IF;

  -- phone → business_phone
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'phone')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'business_phone') THEN
    ALTER TABLE manufacturers RENAME COLUMN phone TO business_phone;
  END IF;

  -- email → company_email
  IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'email')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'company_email') THEN
    ALTER TABLE manufacturers RENAME COLUMN email TO company_email;
  END IF;
END
$$;

-- ========================================
-- 3. manufacturers 테이블 신규 필드 추가
-- ========================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'email_verified') THEN
    ALTER TABLE manufacturers ADD COLUMN email_verified BOOLEAN DEFAULT false;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'manufacturers' AND column_name = 'ceo_phone_verified') THEN
    ALTER TABLE manufacturers ADD COLUMN ceo_phone_verified BOOLEAN DEFAULT false;
  END IF;
END
$$;

-- ========================================
-- 4. verification_codes 테이블 생성
-- ========================================
CREATE TABLE IF NOT EXISTS verification_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  code VARCHAR(6) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('phone', 'email', 'password_reset')),
  target VARCHAR(255) NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_verification_codes_target ON verification_codes(target);
CREATE INDEX IF NOT EXISTS idx_verification_codes_expires ON verification_codes(expires_at);

-- ========================================
-- 5. 인덱스 보강
-- ========================================
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_manufacturers_business_number ON manufacturers(business_number);
