import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const run = async () => {
  const dbName = process.env.DB_NAME || 'mentor_mentee_db';
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: dbName,
    dateStrings: true
  });

  const lines = [];
  lines.push('-- =====================================================================');
  lines.push(`-- FULL DATABASE DUMP (SCHEMA + DATA): ${dbName}`);
  lines.push(`-- Generated at: ${new Date().toISOString()}`);
  lines.push('-- =====================================================================');
  lines.push('');
  lines.push(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
  lines.push(`USE \`${dbName}\`;`);
  lines.push('');
  lines.push('SET FOREIGN_KEY_CHECKS = 0;');
  lines.push("SET SQL_MODE = 'NO_AUTO_VALUE_ON_ZERO';");
  lines.push('');

  const [tables] = await connection.query(`SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'`);
  const tableKey = Object.keys(tables[0])[0];
  let totalRows = 0;

  for (const t of tables) {
    const tableName = t[tableKey];
    const [[createRow]] = await connection.query(`SHOW CREATE TABLE \`${tableName}\``);
    const createSql = createRow['Create Table'];

    lines.push(`-- ─── Table: ${tableName} ───────────────────────────────────────`);
    lines.push(`DROP TABLE IF EXISTS \`${tableName}\`;`);
    lines.push(`${createSql};`);
    lines.push('');

    const [rows] = await connection.query(`SELECT * FROM \`${tableName}\``);
    if (rows.length > 0) {
      totalRows += rows.length;
      const cols = Object.keys(rows[0]).map((c) => `\`${c}\``).join(', ');
      const chunkSize = 100;
      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize);
        const valuesSql = chunk
          .map((row) => {
            const vals = Object.values(row).map((v) => connection.escape(v));
            return `(${vals.join(', ')})`;
          })
          .join(',\n  ');
        lines.push(`INSERT INTO \`${tableName}\` (${cols}) VALUES\n  ${valuesSql};`);
      }
      lines.push('');
    }
  }

  lines.push('SET FOREIGN_KEY_CHECKS = 1;');
  lines.push('');

  const outPath = path.join(__dirname, 'mentor_mentee_full_dump.sql');
  fs.writeFileSync(outPath, lines.join('\n'), 'utf8');

  console.log(`✅ Exported ${tables.length} tables and ${totalRows} total rows to: ${outPath}`);
  await connection.end();
};

run().catch((err) => {
  console.error('❌ Export failed:', err.message);
  process.exit(1);
});
