import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('mac_agents')
export class MacAgent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  branch_id: string;

  @Column({ unique: true })
  serial_number: string;

  @Column()
  secret_token: string;

  @Column({ nullable: true })
  ip_local: string;

  @Column({ nullable: true })
  os_version: string;

  @Column({ nullable: true })
  agent_version: string;

  @Column({ default: 'inactive' })
  status: 'active' | 'inactive' | 'error';

  @Column({ nullable: true })
  last_heartbeat: Date;

  @Column({ nullable: true })
  registered_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
