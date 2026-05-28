import { User } from 'src/auth/user.entity';
import { Battle } from 'src/battles/entities/battle.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany } from 'typeorm';

@Entity()
export class Character {
  @PrimaryGeneratedColumn()
  id!: number;
  
  @Column()
  userId!: number;
  
  @ManyToOne(() => User, user => user.characters)
  user!: User;

  @OneToMany(() => Battle, battle => battle.character)
  battles!: Battle;

  @Column()
  name!: string;

  @Column()
  sex!: string;

  @Column()
  race!: string;

  @Column()
  class!: string;

  @Column({ default: 0 })
  roadmap_level!: number;

  @Column()
  image?: string;

  @Column({ default: true })
  newcomer!: boolean;

  @Column({ default: true })
  active!: boolean;
}