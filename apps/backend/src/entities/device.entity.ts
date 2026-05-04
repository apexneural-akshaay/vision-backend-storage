import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('devices')
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  branch_id: string;

  @Column({ unique: true })
  device_id: string;

  @Column()
  name: string;

  @Column()
  type: 'NVR' | 'DVR' | 'RTSP';

  @Column()
  ip_address: string;

  @Column({ default: 554 })
  port: number;

  @Column({ nullable: true })
  username: string;

  @Column({ nullable: true })
  password_enc: string;

  @Column({ default: 'offline' })
  status: 'online' | 'offline';

  @Column({ nullable: true })
  last_seen: Date;

  @CreateDateColumn()
  created_at: Date;
}
