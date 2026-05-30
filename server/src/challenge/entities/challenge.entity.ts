import { Battle } from 'src/battles/entities/battle.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity()
export class Challenge {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => Battle, battle => battle.challenges)
  battle!: Battle;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'varchar' })
  category!: string;

  @Column({ type: 'float', default: 0 })
  progression!: number;

  @Column({ type: 'boolean', default: false })
  finished!: boolean;

  @Column({ type: 'int', nullable: true })
  athlete_count!: number;

  @Column({ type: 'timestamp', nullable: true })
  start_date_local!: Date;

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
  calories!: number;

  @Column({ type: 'float', nullable: true })
  average_cadence!: number;

  @Column({ type: 'float', nullable: true })
  average_watts!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
