import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('models')
export class Model {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  org_id: string;

  @Column()
  name: string;

  @Column()
  version: string;

  @Column({ default: 'YOLOv8' })
  framework: string;

  @Column()
  visibility: 'platform' | 'org';

  @Column()
  model_s3_path: string;

  @Column()
  inference_s3_path: string;

  @Column({ nullable: true })
  webhook_endpoint: string;

  @Column({ type: 'float', nullable: true })
  accuracy: number;

  @Column({ default: false })
  is_deleted: boolean;

  @CreateDateColumn()
  created_at: Date;
}
