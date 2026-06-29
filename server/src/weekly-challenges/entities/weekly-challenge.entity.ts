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

  @ManyToOne(() => User, {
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

  @Column({ type: 'bigint', nullable: true })
  used_activity_id!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  used_activity_name!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  used_activity_date!: Date | null;

  @Column({ type: 'float', nullable: true })
  used_activity_value!: number | null;

  @Column({ type: 'int', nullable: true })
  athlete_count!: number | null;

  @Column({ type: 'time', nullable: true })
  start_date_local!: string | null;

  @Column({ type: 'float', nullable: true })
  distance!: number | null;

  @Column({ type: 'int', nullable: true })
  moving_time!: number | null;

  @Column({ type: 'float', nullable: true })
  total_elevation_gain!: number | null;

  @Column({ type: 'float', nullable: true })
  average_speed!: number | null;

  @Column({ type: 'float', nullable: true })
  max_speed!: number | null;

  @Column({ type: 'float', nullable: true })
  average_cadence!: number | null;

  @Column({ type: 'float', nullable: true })
  average_heartrate!: number | null;

  @Column({ type: 'float', nullable: true })
  max_heartrate!: number | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
