const { Pool } = require('pg');

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://genuine_user:password@localhost:5432/genuinedb'
  });

  // 1. 모든 인증코드 삭제
  const codes = await pool.query('DELETE FROM verification_codes');
  console.log('Deleted all codes:', codes.rowCount);

  // 2. 모든 제조사 삭제
  const mfg = await pool.query('DELETE FROM manufacturers');
  console.log('Deleted all manufacturers:', mfg.rowCount);

  // 3. admin 제외 모든 사용자 삭제
  const users = await pool.query("DELETE FROM users WHERE user_type != 'admin'");
  console.log('Deleted non-admin users:', users.rowCount);

  // 확인
  const remaining = await pool.query('SELECT id, name, phone, email, user_type FROM users ORDER BY id');
  console.log('\n=== Remaining Users ===');
  remaining.rows.forEach(u => console.log(`#${u.id} ${u.name} | ${u.phone} | ${u.email} | ${u.user_type}`));

  await pool.end();
}

main().catch(console.error);
