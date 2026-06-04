const { Pool } = require('pg');

async function main() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://genuine_user:password@localhost:5432/genuinedb'
  });

  const result = await pool.query('SELECT id, phone, email, name, user_type, created_at FROM users ORDER BY id DESC LIMIT 20');
  console.log('=== Users in DB ===');
  result.rows.forEach(u => console.log(`#${u.id} ${u.name} | phone:${u.phone} | email:${u.email} | type:${u.user_type} | ${u.created_at}`));

  const mfg = await pool.query('SELECT id, user_id, company_name, company_email FROM manufacturers ORDER BY id DESC LIMIT 10');
  console.log('\n=== Manufacturers in DB ===');
  mfg.rows.forEach(m => console.log(`#${m.id} user:${m.user_id} | ${m.company_name} | email:${m.company_email}`));

  await pool.end();
}

main().catch(console.error);
