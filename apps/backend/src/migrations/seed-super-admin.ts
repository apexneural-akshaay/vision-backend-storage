/**
 * Run once to create the first super_admin:
 *   npx ts-node src/migrations/seed-super-admin.ts
 *
 * Edit NAME, EMAIL, PASSWORD below before running.
 */
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const ds = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  ssl: false,
});

async function main() {
  await ds.initialize();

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

  console.log(`✓ super_admin created: ${EMAIL} / ${PASSWORD}`);
  await ds.destroy();
}

main().catch(e => { console.error(e); process.exit(1); });
