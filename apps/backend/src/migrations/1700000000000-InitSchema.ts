import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitSchema1700000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS platform_users (
        id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name                 TEXT NOT NULL,
        email                TEXT UNIQUE NOT NULL,
        password_hash        TEXT NOT NULL,
        role                 TEXT NOT NULL CHECK (role IN ('super_admin','admin','viewer')),
        is_active            BOOLEAN DEFAULT true,
        must_change_password BOOLEAN DEFAULT false,
        created_by           UUID REFERENCES platform_users(id),
        created_at           TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS orgs (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       TEXT NOT NULL,
        slug       TEXT UNIQUE NOT NULL,
        logo_url   TEXT,
        org_code   TEXT UNIQUE NOT NULL,
        is_active  BOOLEAN DEFAULT true,
        created_by UUID REFERENCES platform_users(id),
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS org_users (
        id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id               UUID NOT NULL REFERENCES orgs(id),
        name                 TEXT NOT NULL,
        email                TEXT UNIQUE NOT NULL,
        password_hash        TEXT NOT NULL,
        role                 TEXT NOT NULL CHECK (role IN ('org_admin','org_viewer')),
        is_active            BOOLEAN DEFAULT true,
        must_change_password BOOLEAN DEFAULT false,
        created_by           UUID REFERENCES org_users(id),
        created_at           TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS branches (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id      UUID NOT NULL REFERENCES orgs(id),
        name        TEXT NOT NULL,
        address     TEXT,
        timezone    TEXT DEFAULT 'UTC',
        status      TEXT DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
        approved_by UUID REFERENCES platform_users(id),
        approved_at TIMESTAMP,
        created_at  TIMESTAMP DEFAULT NOW()
      )
    `);

    // Branch users — no longer carry a single branch_id or role.
    // Their (branch, role) assignments live in branch_user_roles.
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS branch_users (
        id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id               UUID NOT NULL REFERENCES orgs(id),
        name                 TEXT NOT NULL,
        email                TEXT UNIQUE NOT NULL,
        password_hash        TEXT NOT NULL,
        is_active            BOOLEAN DEFAULT true,
        must_change_password BOOLEAN DEFAULT false,
        created_by           UUID REFERENCES org_users(id),
        created_at           TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS branch_user_roles (
        id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        branch_user_id  UUID NOT NULL REFERENCES branch_users(id) ON DELETE CASCADE,
        branch_id       UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
        role            TEXT NOT NULL CHECK (role IN ('branch_admin','branch_viewer')),
        created_at      TIMESTAMP DEFAULT NOW(),
        UNIQUE (branch_user_id, branch_id)
      )
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_branch_user_roles_user ON branch_user_roles(branch_user_id)`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS idx_branch_user_roles_branch ON branch_user_roles(branch_id)`,
    );

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS mac_agents (
        id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        branch_id      UUID NOT NULL UNIQUE REFERENCES branches(id),
        serial_number  TEXT UNIQUE NOT NULL,
        secret_token   TEXT NOT NULL,
        ip_local       TEXT,
        os_version     TEXT,
        agent_version  TEXT,
        status         TEXT DEFAULT 'inactive' CHECK (status IN ('active','inactive','error')),
        last_heartbeat TIMESTAMP,
        registered_at  TIMESTAMP,
        created_at     TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS devices (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        branch_id    UUID NOT NULL REFERENCES branches(id),
        device_id    TEXT UNIQUE NOT NULL,
        name         TEXT NOT NULL,
        type         TEXT NOT NULL CHECK (type IN ('NVR','DVR','RTSP')),
        ip_address   TEXT NOT NULL,
        port         INTEGER DEFAULT 554,
        username     TEXT,
        password_enc TEXT,
        status       TEXT DEFAULT 'offline' CHECK (status IN ('online','offline')),
        last_seen    TIMESTAMP,
        created_at   TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS cameras (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        device_id  UUID NOT NULL REFERENCES devices(id),
        name       TEXT NOT NULL,
        channel    INTEGER NOT NULL,
        rtsp_url   TEXT NOT NULL,
        resolution TEXT,
        is_active  BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS models (
        id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id            UUID REFERENCES orgs(id),
        name              TEXT NOT NULL,
        version           TEXT NOT NULL,
        framework         TEXT DEFAULT 'YOLOv8',
        visibility        TEXT NOT NULL CHECK (visibility IN ('platform','org')),
        model_s3_path     TEXT NOT NULL,
        inference_s3_path TEXT NOT NULL,
        webhook_endpoint  TEXT,
        accuracy          FLOAT,
        is_deleted        BOOLEAN DEFAULT false,
        created_at        TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS deployments (
        id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        branch_id    UUID NOT NULL REFERENCES branches(id),
        camera_id    UUID NOT NULL REFERENCES cameras(id),
        model_id     UUID NOT NULL REFERENCES models(id),
        mac_agent_id UUID NOT NULL REFERENCES mac_agents(id),
        pipeline     JSONB NOT NULL,
        status       TEXT DEFAULT 'running' CHECK (status IN ('running','stopped','error')),
        started_at   TIMESTAMP DEFAULT NOW(),
        stopped_at   TIMESTAMP,
        created_at   TIMESTAMP DEFAULT NOW()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS events (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        deployment_id UUID NOT NULL REFERENCES deployments(id),
        camera_id     UUID NOT NULL REFERENCES cameras(id),
        branch_id     UUID NOT NULL REFERENCES branches(id),
        org_id        UUID NOT NULL REFERENCES orgs(id),
        event_type    TEXT NOT NULL,
        image_s3_key  TEXT,
        metadata      JSONB,
        triggered_at  TIMESTAMP NOT NULL,
        created_at    TIMESTAMP DEFAULT NOW()
      )
    `);

    for (const table of ['branches', 'branch_users', 'devices', 'cameras', 'deployments', 'events']) {
      await queryRunner.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
    }

    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON branches
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (org_id = current_setting('app.current_org_id', true)::uuid)
    `);
    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON branch_users
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (org_id = current_setting('app.current_org_id', true)::uuid)
    `);
    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON devices
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (
          branch_id IN (
            SELECT id FROM branches
            WHERE org_id = current_setting('app.current_org_id', true)::uuid
          )
        )
    `);
    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON cameras
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (
          device_id IN (
            SELECT d.id FROM devices d
            JOIN branches b ON b.id = d.branch_id
            WHERE b.org_id = current_setting('app.current_org_id', true)::uuid
          )
        )
    `);
    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON deployments
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (branch_id IN (
          SELECT id FROM branches
          WHERE org_id = current_setting('app.current_org_id', true)::uuid
        ))
    `);
    await queryRunner.query(`
      CREATE POLICY tenant_isolation ON events
        AS PERMISSIVE FOR ALL TO PUBLIC
        USING (org_id = current_setting('app.current_org_id', true)::uuid)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const tables = [
      'events','deployments','cameras','devices','mac_agents',
      'branch_user_roles','branch_users','branches','org_users','orgs','models','platform_users',
    ];
    for (const t of tables) {
      await queryRunner.query(`DROP TABLE IF EXISTS ${t} CASCADE`);
    }
  }
}
