-- 마이그레이션: 003_make_email_nullable
-- 소비자 회원가입 시 이메일 필수 아님 (로그인은 휴대폰으로)

ALTER TABLE users ALTER COLUMN email DROP NOT NULL;
