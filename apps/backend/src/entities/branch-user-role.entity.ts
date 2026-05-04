import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Unique } from 'typeorm';

export type BranchRole = 'branch_admin' | 'branch_viewer';

@Entity('branch_user_roles')
@Unique(['branch_user_id', 'branch_id'])
export class BranchUserRole {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  branch_user_id: string;

  @Column()
  branch_id: string;

  @Column({ type: 'text' })
  role: BranchRole;

  @CreateDateColumn()
  created_at: Date;
}
