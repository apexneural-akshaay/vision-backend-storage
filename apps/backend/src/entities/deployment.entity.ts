import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('deployments')
export class Deployment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  branch_id: string;

  @Column()
  camera_id: string;

  @Column()
  model_id: string;

  @Column()
  mac_agent_id: string;

  @Column({ type: 'jsonb' })
  pipeline: object;

  @Column({ default: 'running' })
  status: 'running' | 'stopped' | 'error';

  @Column({ nullable: true })
  stopped_at: Date;

  @CreateDateColumn()
  started_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
