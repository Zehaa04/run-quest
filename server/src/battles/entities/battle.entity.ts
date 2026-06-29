import { Challenge } from 'src/challenges/entities/challenge.entity';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';

@Entity()
export class Battle {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  level!: number;

  @OneToMany(() => Challenge, challenge => challenge.battle)
  challenges!: Challenge[];

  @ManyToOne(() => Roadmap, roadmap => roadmap.current_battle, {
    onDelete: 'CASCADE',
  })
  roadmap!: Roadmap;

  @Column()
  monster_id!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'float' })
  total_distance!: number;

  @Column({ type: 'float', default: 0 })
  progression!: number;

  @Column({ type: 'boolean', default: false })
  finished!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  finished_at!: Date | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
