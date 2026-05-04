/**
 * Wipes the public schema, runs InitSchema, and seeds the super_admin.
 *   npx ts-node src/migrations/reset-and-migrate.ts
 */
import { DataSource, QueryRunner } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import { InitSchema1700000000000 } from './1700000000000-InitSchema';

dotenv.config();

async function main() {
  const ds = new DataSource({
    type: 'postgres',
    url: process.env.DATABASE_URL,
    ssl: false,
  });
  await ds.initialize();

  console.log('▸ Dropping public schema…');
  await ds.query(`DROP SCHEMA IF EXISTS public CASCADE`);
  await ds.query(`CREATE SCHEMA public`);
  await ds.query(`GRANT ALL ON SCHEMA public TO public`);
  await ds.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto`);

  console.log('▸ Running InitSchema migration…');
  const qr: QueryRunner = ds.createQueryRunner();
  await qr.connect();
  const migration = new InitSchema1700000000000();
  await migration.up(qr);
  await qr.release();

  console.log('▸ Seeding super_admin…');
  const NAME = 'Super Admin';
  const EMAIL = 'admin@apexneural.com';
  const PASSWORD = 'ChangeMe@123';
  const hash = await bcrypt.hash(PASSWORD, 10);
  await ds.query(
    `INSERT INTO platform_users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'super_admin')
     ON CONFLICT (email) DO NOTHING`,
    [NAME, EMAIL, hash],
  );
  console.log(`✓ super_admin: ${EMAIL} / ${PASSWORD}`);

  await ds.destroy();
  console.log('✓ done');
}

main().catch(e => { console.error(e); process.exit(1); });
