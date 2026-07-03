import { User } from 'src/auth/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class WeeklyChallenge {
  @PrimaryGeneratedColumn()
  id!: number;
  @ManyToOne(() => User, (user) => user.characters, {
    onDelete: 'CASCADE',
  })
  user!: User;

  @Column({ type: 'date' })
  week_start!: string;

  @Column({ type: 'date' })
  week_end!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar' })
  category!: string;

  @Column({ type: 'float', default: 0 })
  progression!: number;

  @Column({ type: 'int', default: 1 })
  target_battles!: number;

  @Column({ type: 'int', default: 0 })
  completed_battles!: number;

  @Column({ type: 'boolean', default: false })
  finished!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  finished_at!: Date | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
