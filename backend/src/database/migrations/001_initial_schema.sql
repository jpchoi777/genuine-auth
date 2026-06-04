-- 정품인증 웹앱 초기 데이터베이스 스키마 (PostgreSQL)
-- 마이그레이션: 001_initial_schema
-- v2: 회원가입 필드 확장 (2026-05-26)

-- ========================================
-- 사용자 테이블 (소비자 + 제조사 로그인)
-- ========================================
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255),                         -- 제조사 로그인 ID, 소비자는 NULL 가능
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),                          -- 소비자 로그인 ID로 사용
  user_type VARCHAR(20) NOT NULL CHECK (user_type IN ('consumer', 'manufacturer', 'admin')),

  -- 소비자 전용 필드
  birth_date DATE,
  address TEXT,
  phone_verified BOOLEAN DEFAULT false,

  -- 제조사 전용 필드
  company_email VARCHAR(255),                 -- 제조사 사업자 메일

  -- 공통
  is_verified BOOLEAN DEFAULT false,
  verification_token VARCHAR(255),
  reset_password_token VARCHAR(255),
  reset_password_expires TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP
);

-- ========================================
-- 제조사 상세 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS manufacturers (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  company_name VARCHAR(255) NOT NULL,
  business_number VARCHAR(20) UNIQUE NOT NULL,
  business_address TEXT NOT NULL,
  business_phone VARCHAR(20) NOT NULL,
  ceo_name VARCHAR(100) NOT NULL,
  company_email VARCHAR(255) NOT NULL,
  email_verified BOOLEAN DEFAULT false,
  ceo_phone_verified BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT false,
  approved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 제품 카테고리 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS product_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  parent_id INTEGER REFERENCES product_categories(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 제품 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  manufacturer_id INTEGER REFERENCES manufacturers(id) ON DELETE CASCADE,
  category_id INTEGER REFERENCES product_categories(id) ON DELETE SET NULL,
  name VARCHAR(255) NOT NULL,
  model_number VARCHAR(100),
  description TEXT,
  price DECIMAL(10, 2),
  material TEXT,
  origin_country VARCHAR(100) DEFAULT '대한민국',
  production_date DATE,
  certification_code VARCHAR(100) UNIQUE NOT NULL,
  qr_code_url VARCHAR(500),
  image_urls TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 인증 기록 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  certification_code VARCHAR(100) NOT NULL,
  certification_method VARCHAR(50) CHECK (certification_method IN ('qr_scan', 'nfc', 'image_ai', 'manual')),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  device_info TEXT,
  ip_address INET,
  is_valid BOOLEAN DEFAULT true,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 위조품 신고 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS counterfeit_reports (
  id SERIAL PRIMARY KEY,
  reporter_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  report_type VARCHAR(50) CHECK (report_type IN ('suspected', 'confirmed', 'false_positive')),
  description TEXT NOT NULL,
  evidence_urls TEXT[],
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'investigating', 'resolved', 'dismissed')),
  admin_notes TEXT,
  resolved_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 블록체인 기록 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS blockchain_records (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  transaction_hash VARCHAR(255) UNIQUE NOT NULL,
  block_number INTEGER,
  contract_address VARCHAR(255),
  event_type VARCHAR(100) NOT NULL,
  event_data JSONB,
  confirmed BOOLEAN DEFAULT false,
  confirmation_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- AI 분석 결과 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS ai_analysis_results (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  image_url VARCHAR(500) NOT NULL,
  model_version VARCHAR(50) NOT NULL,
  confidence_score DECIMAL(5, 4),
  is_genuine BOOLEAN,
  features JSONB,
  analysis_time_ms INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 시스템 로그 테이블
-- ========================================
CREATE TABLE IF NOT EXISTS system_logs (
  id SERIAL PRIMARY KEY,
  level VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  meta JSONB,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 인증번호 저장 테이블 (휴대폰/이메일 인증용)
-- ========================================
CREATE TABLE IF NOT EXISTS verification_codes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  code VARCHAR(6) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('phone', 'email', 'password_reset')),
  target VARCHAR(255) NOT NULL, -- 전화번호 또는 이메일
  expires_at TIMESTAMP NOT NULL,
  is_used BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ========================================
-- 인덱스
-- ========================================
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_user_type ON users(user_type);
CREATE INDEX IF NOT EXISTS idx_manufacturers_user_id ON manufacturers(user_id);
CREATE INDEX IF NOT EXISTS idx_manufacturers_business_number ON manufacturers(business_number);
CREATE INDEX IF NOT EXISTS idx_products_certification_code ON products(certification_code);
CREATE INDEX IF NOT EXISTS idx_products_manufacturer_id ON products(manufacturer_id);
CREATE INDEX IF NOT EXISTS idx_certifications_certification_code ON certifications(certification_code);
CREATE INDEX IF NOT EXISTS idx_certifications_product_id ON certifications(product_id);
CREATE INDEX IF NOT EXISTS idx_certifications_created_at ON certifications(created_at);
CREATE INDEX IF NOT EXISTS idx_verification_codes_target ON verification_codes(target);
CREATE INDEX IF NOT EXISTS idx_verification_codes_expires ON verification_codes(expires_at);

-- ========================================
-- updated_at 자동 업데이트 함수
-- ========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- ========================================
-- 트리거 등록
-- ========================================
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
    CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_manufacturers_updated_at') THEN
    CREATE TRIGGER update_manufacturers_updated_at BEFORE UPDATE ON manufacturers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at') THEN
    CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_counterfeit_reports_updated_at') THEN
    CREATE TRIGGER update_counterfeit_reports_updated_at BEFORE UPDATE ON counterfeit_reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_blockchain_records_updated_at') THEN
    CREATE TRIGGER update_blockchain_records_updated_at BEFORE UPDATE ON blockchain_records FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END
$$;

-- ========================================
-- 기본 카테고리 데이터
-- ========================================
INSERT INTO product_categories (name, slug, description) VALUES
('신발', 'shoes', '운동화, 구두, 샌들 등 모든 종류의 신발'),
('의류', 'clothing', '상의, 하의, 아우터 등 의류 제품'),
('가방', 'bags', '백팩, 크로스백, 토트백 등 가방류'),
('소형 가전', 'small-appliances', '소형 전자제품 및 가전제품')
ON CONFLICT (slug) DO NOTHING;
