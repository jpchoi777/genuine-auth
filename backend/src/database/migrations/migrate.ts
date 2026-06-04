import fs from 'fs';
import path from 'path';
import { query } from '../connection';
import { logger } from '../../middleware/logger.middleware';

async function runMigrations() {
  try {
    logger.info('데이터베이스 마이그레이션 시작');

    // 마이그레이션 기록 테이블 (없으면 생성)
    await query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const result = await query('SELECT name FROM migrations ORDER BY applied_at');
    const appliedNames = result.rows.map((m: any) => m.name);

    const migrationsDir = path.join(__dirname);
    const files = fs.readdirSync(migrationsDir)
      .filter(f => f.endsWith('.sql'))
      .sort();

    let count = 0;
    for (const file of files) {
      if (appliedNames.includes(file)) {
        logger.info(`이미 적용됨: ${file}`);
        continue;
      }

      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
      logger.info(`적용 중: ${file}`);

      try {
        await query(sql);
        await query('INSERT INTO migrations (name) VALUES ($1)', [file]);
        count++;
        logger.info(`✅ 적용 완료: ${file}`);
      } catch (err) {
        logger.error(`❌ 적용 실패: ${file}`, { error: err });
        throw err;
      }
    }

    logger.info(count > 0 ? `총 ${count}개 마이그레이션 적용 완료` : '적용할 마이그레이션 없음');
  } catch (error) {
    logger.error('마이그레이션 실패', { error });
    throw error;
  }
}

if (require.main === module) {
  runMigrations()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}

export { runMigrations };
