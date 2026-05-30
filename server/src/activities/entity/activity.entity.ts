import { User } from 'src/auth/user.entity';
import { Entity, Column, ManyToOne, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Activity {
  @PrimaryColumn({ type: 'bigint' })
  id!: string;

  @Column({ type: 'varchar', length: 255 })
  name?: string;

  @ManyToOne(() => User, user => user.activities)
  user!: User;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  distance!: number;

  @Column({ type: 'int' })
  moving_time!: number;

  @Column({ type: 'int' })
  athlete_count!: number;

  @Column({ type: 'timestamp' })
  start_date_local!: Date;

  @Column({ type: 'float' })
  total_elevation_gain!: number;

  @Column({ type: 'float' })
  average_speed!: number;

  @Column({ type: 'float' })
  max_speed!: number;

  @Column({ type: 'boolean', default: false })
  has_heartrate!: boolean;

  @Column({ type: 'float', nullable: true })
  average_heartrate!: number;

  @Column({ type: 'float', nullable: true })
  max_heartrate!: number;

  @Column({ type: 'float', nullable: true })
  average_cadence!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
