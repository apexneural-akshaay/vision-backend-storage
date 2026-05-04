import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  deployment_id: string;

  @Column()
  camera_id: string;

  @Column()
  branch_id: string;

  @Column()
  org_id: string;

  @Column()
  event_type: string;

  @Column({ nullable: true })
  image_s3_key: string;

  @Column({ type: 'jsonb', nullable: true })
  metadata: object;

  @Column()
  triggered_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
