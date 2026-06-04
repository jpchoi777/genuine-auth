const { Pool } = require('pg');
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://genuine_user:password@localhost:5432/genuinedb'
});

async function main() {
  const db = await pool.query('SELECT current_database(), current_user, version()');
  console.log('DB:', db.rows[0]);

  const users = await pool.query('SELECT id, phone, email, name, user_type FROM users ORDER BY id');
  console.log('\nUsers:', JSON.stringify(users.rows, null, 2));

  const constraints = await pool.query(
    "SELECT conname, contype FROM pg_constraint WHERE conrelid = 'users'::regclass"
  );
  console.log('\nConstraints on users:', constraints.rows.map(r => r.conname + ' (' + r.contype + ')'));

  await pool.end();
}

main().catch(console.error);
