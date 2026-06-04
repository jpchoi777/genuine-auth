const { Pool } = require('pg');

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://genuine_user:password@localhost:5432/genuinedb'
  });

  // Delete verification codes
  const codes = await pool.query(
    "DELETE FROM verification_codes WHERE target = '01082856680' OR target = '01012345678'"
  );
  console.log('Deleted codes:', codes.rowCount);

  // Delete manufacturers first (has FK to users)
  const mfg = await pool.query(
    "DELETE FROM manufacturers WHERE company_email = 'ceo@daehan.com'"
  );
  console.log('Deleted manufacturers:', mfg.rowCount);

  // Delete users
  const users = await pool.query(
    "DELETE FROM users WHERE phone = '01082856680' OR phone = '01012345678' OR email = 'ceo@daehan.com'"
  );
  console.log('Deleted users:', users.rowCount);

  await pool.end();
}

main().catch(console.error);
