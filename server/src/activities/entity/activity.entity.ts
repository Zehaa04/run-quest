import { User } from 'src/auth/user.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';

@Entity()
export class Activity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'user_id' })
  userId!: number;

  @ManyToOne(() => User, user => user.activities)
  @JoinColumn({ name: 'user_id' })
  user!: User;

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

  @Column({ type: 'float' })
  calories!: number;


  @Column({ default: 'Run' })
  type!: string;

  @Column({ type: 'boolean', default: false })
  has_heartrate!: boolean;

  @Column({ type: 'float', nullable: true })
  average_heartrate!: number;

  @Column({ type: 'float', nullable: true })
  max_heartrate!: number;

  @Column({ type: 'float', nullable: true })
  average_cadence!: number;

  @Column({ type: 'float', nullable: true })
  average_watts!: number;

  @Column({ type: 'jsonb', nullable: true })
  laps!: {
    distance_400m?: number;
    distance_half_mile?: number;
    distance_1k?: number;
    distance_1_mile?: number;
    distance_2_mile?: number;
  };
}
