import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query, transaction } from '../database/connection';
import { ApiError } from '../middleware/error.middleware';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// ============================
// 소비자 회원가입
// ============================
export async function registerConsumer(data: {
  name: string;
  email: string;
  password: string;
  phone: string;
  birth_date: string;
  address: string;
  detail_address?: string;
}) {
  // 이메일 중복 확인
  const existingEmail = await query('SELECT id FROM users WHERE email = $1', [data.email]);
  if (existingEmail.rows.length > 0) {
    throw new ApiError(409, '이미 사용 중인 이메일입니다.', 'EMAIL_DUPLICATE');
  }

  // 휴대폰 중복 확인
  const existingPhone = await query('SELECT id FROM users WHERE phone = $1', [data.phone]);
  if (existingPhone.rows.length > 0) {
    throw new ApiError(409, '이미 등록된 휴대폰 번호입니다.', 'PHONE_DUPLICATE');
  }

  const password_hash = await bcrypt.hash(data.password, 12);

  const result = await query(
    `INSERT INTO users (name, email, password_hash, phone, user_type, birth_date, address, detail_address, phone_verified)
     VALUES ($1, $2, $3, $4, 'consumer', $5, $6, $7, false)
     RETURNING id, name, email, phone, user_type, birth_date, address, detail_address, phone_verified, created_at`,
    [data.name, data.email, password_hash, data.phone, data.birth_date, data.address, data.detail_address || '']
  );

  const user = result.rows[0];
  const token = generateToken(user);

  return { user, token };
}

// ============================
// 제조사 회원가입
// ============================
export async function registerManufacturer(data: {
  company_name: string;
  password: string;
  business_number: string;
  business_address: string;
  business_detail_address?: string;
  business_phone: string;
  ceo_name: string;
  company_email: string;
}) {
  // 이메일 중복 확인
  const existingEmail = await query('SELECT id FROM users WHERE email = $1', [data.company_email]);
  if (existingEmail.rows.length > 0) {
    throw new ApiError(409, '이미 등록된 이메일입니다.', 'EMAIL_DUPLICATE');
  }

  // 사업자번호 중복 확인
  const existingBiz = await query('SELECT id FROM manufacturers WHERE business_number = $1', [data.business_number]);
  if (existingBiz.rows.length > 0) {
    throw new ApiError(409, '이미 등록된 사업자번호입니다.', 'BIZ_DUPLICATE');
  }

  const password_hash = await bcrypt.hash(data.password, 12);

  return transaction(async (client) => {
    // 1. users 테이블에 생성
    const userResult = await client.query(
      `INSERT INTO users (email, password_hash, name, user_type, company_email)
       VALUES ($1, $2, $3, 'manufacturer', $4)
       RETURNING id, name, email, user_type, created_at`,
      [data.company_email, password_hash, data.ceo_name, data.company_email]
    );
    const user = userResult.rows[0];

    // 2. manufacturers 테이블에 생성
    const mfgResult = await client.query(
      `INSERT INTO manufacturers (user_id, company_name, business_number, business_address, business_detail_address, business_phone, ceo_name, company_email)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [user.id, data.company_name, data.business_number, data.business_address, data.business_detail_address || '', data.business_phone, data.ceo_name, data.company_email]
    );

    const token = generateToken(user);
    return { user, manufacturer: mfgResult.rows[0], token };
  });
}

// ============================
// 로그인
// ============================
export async function login(loginId: string, password: string) {
  // 이메일 또는 휴대폰으로 사용자 찾기
  const result = await query(
    'SELECT * FROM users WHERE email = $1 OR phone = $1',
    [loginId]
  );

  if (result.rows.length === 0) {
    throw new ApiError(401, '아이디 또는 비밀번호가 일치하지 않습니다.', 'LOGIN_FAILED');
  }

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);

  if (!valid) {
    throw new ApiError(401, '아이디 또는 비밀번호가 일치하지 않습니다.', 'LOGIN_FAILED');
  }

  // 마지막 로그인 시간 업데이트
  await query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);

  // 비밀번호 해시 제거
  delete user.password_hash;

  const token = generateToken(user);
  return { user, token };
}

// ============================
// 프로필 조회
// ============================
export async function getProfile(userId: number) {
  const result = await query(
    `SELECT u.id, u.email, u.name, u.phone, u.user_type,
            u.birth_date, u.address, u.detail_address,
            u.is_verified, u.phone_verified,
            u.created_at, u.last_login_at,
            m.id AS mfg_id, m.company_name, m.ceo_name,
            m.business_number, m.business_address, m.business_detail_address,
            m.business_phone, m.company_email,
            m.email_verified, m.ceo_phone_verified, m.is_approved
     FROM users u
     LEFT JOIN manufacturers m ON m.user_id = u.id
     WHERE u.id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, '사용자를 찾을 수 없습니다.');
  }

  const row = result.rows[0];
  
  // 제조사 정보 분리
  const user = {
    id: row.id,
    email: row.email,
    name: row.name,
    phone: row.phone,
    user_type: row.user_type,
    birth_date: row.birth_date,
    address: row.address,
    detail_address: row.detail_address,
    is_verified: row.is_verified,
    phone_verified: row.phone_verified,
    created_at: row.created_at,
    last_login_at: row.last_login_at,
  };

  let manufacturer = null;
  if (row.user_type === 'manufacturer' && row.mfg_id) {
    manufacturer = {
      id: row.mfg_id,
      company_name: row.company_name,
      ceo_name: row.ceo_name,
      business_number: row.business_number,
      business_address: row.business_address,
      business_detail_address: row.business_detail_address,
      business_phone: row.business_phone,
      company_email: row.company_email,
      email_verified: row.email_verified,
      ceo_phone_verified: row.ceo_phone_verified,
      is_approved: row.is_approved,
    };
  }

  return { user, manufacturer };
}

// ============================
// 이메일 중복 체크
// ============================
export async function checkEmailExists(email: string) {
  const userResult = await query('SELECT id FROM users WHERE email = $1', [email]);
  const mfgResult = await query('SELECT id FROM manufacturers WHERE company_email = $1', [email]);
  
  return {
    exists: userResult.rows.length > 0 || mfgResult.rows.length > 0,
    userExists: userResult.rows.length > 0,
    manufacturerExists: mfgResult.rows.length > 0,
  };
}

// ============================
// 인증번호 생성 (휴대폰/이메일)
// ============================
export async function sendVerificationCode(target: string, type: 'phone' | 'email') {
  // 6자리 난수 생성
  const code = Math.floor(100000 + Math.random() * 900000).toString();

  // 만료 시간 (5분 후)
  const expires_at = new Date(Date.now() + 5 * 60 * 1000);

  // 기존 미사용 코드 무효화
  await query(
    `UPDATE verification_codes SET is_used = true
     WHERE target = $1 AND type = $2 AND is_used = false`,
    [target, type]
  );

  // 새 코드 저장
  await query(
    `INSERT INTO verification_codes (code, type, target, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [code, type, target, expires_at]
  );

  // TODO: 실제 SMS/Email 발송은 외부 서비스 연동 필요
  console.log(`[인증번호] ${type} → ${target}: ${code}`);

  return { message: '인증번호가 발송되었습니다.' };
}

// ============================
// 인증번호 확인
// ============================
export async function verifyCode(target: string, code: string, type: 'phone' | 'email') {
  const result = await query(
    `SELECT * FROM verification_codes
     WHERE target = $1 AND code = $2 AND type = $3
       AND is_used = false AND expires_at > NOW()
     ORDER BY created_at DESC LIMIT 1`,
    [target, code, type]
  );

  if (result.rows.length === 0) {
    throw new ApiError(400, '인증번호가 올바르지 않거나 만료되었습니다.', 'INVALID_CODE');
  }

  // 코드 사용 처리
  await query('UPDATE verification_codes SET is_used = true WHERE id = $1', [result.rows[0].id]);

  return { verified: true, message: '인증이 완료되었습니다.' };
}

// ============================
// 토큰 생성
// ============================
function generateToken(user: any) {
  return jwt.sign(
    { id: user.id, email: user.email, user_type: user.user_type },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN as any }
  );
}
