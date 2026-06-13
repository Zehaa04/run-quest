import { Battle } from 'src/battles/entities/battle.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Challenge {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Battle, battle => battle.challenges, {
    onDelete: 'CASCADE',
  })
  battle!: Battle;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar' })
  category!: string;

  @Column({ type: 'boolean', default: false })
  finished!: boolean;

  @Column({ type: 'bigint', nullable: true })
  used_activity_id!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  used_activity_name!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  used_activity_date!: Date | null;

  @Column({ type: 'float', nullable: true })
  used_activity_value!: number | null;

  @Column({ type: 'int', nullable: true })
  athlete_count!: number;

  @Column({ type: 'time', nullable: true })
  start_date_local!: string;

  @Column({ type: 'float', nullable: true })
  distance!: number;

  @Column({ type: 'int', nullable: true })
  moving_time!: number;

  @Column({ type: 'float', nullable: true })
  total_elevation_gain!: number;

  @Column({ type: 'float', nullable: true })
  average_speed!: number;

  @Column({ type: 'float', nullable: true })
  max_speed!: number;

  @Column({ type: 'float', nullable: true })
  average_cadence!: number;

  @Column({ type: 'float', nullable: true })
  average_heartrate!: number;

  @Column({ type: 'float', nullable: true })
  max_heartrate!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}