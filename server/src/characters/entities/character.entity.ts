import { User } from 'src/auth/user.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { Roadmap } from 'src/roadmap/entities/roadmap.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, UpdateDateColumn, OneToOne } from 'typeorm';

@Entity()
export class Character {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, user => user.characters)
  user!: User;

  @OneToOne(() => Roadmap, (roadmap) => roadmap.character)
  roadmap!: Roadmap;

  @Column()
  name!: string;

  @Column()
  sex!: string;

  @Column()
  race!: string;

  @Column()
  class!: string;

  @Column()
  image?: string;

  @Column({ default: true })
  active!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}