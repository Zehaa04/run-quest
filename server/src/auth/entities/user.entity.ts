import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Character } from 'src/characters/entities/character.entity';
import { Activity } from 'src/activities/entity/activity.entity';
import { RefreshToken } from './refresh-token.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column({ nullable: true })
  first_name?: string;

  @Column({ nullable: true })
  last_name?: string;

  @Column({ nullable: true })
  picture?: string;

  @OneToMany(() => RefreshToken, token => token.user)
  refresh_tokens!: RefreshToken[];

  @OneToMany(() => Character, character => character.user)
  characters!: Character[];

  @OneToMany(() => Activity, activity => activity.user)
  activities!: Activity[];

  @Column({ type: 'int', nullable: true })
  strava_id!: number | null;

  @Column({ nullable: true, default: 0 })
  athlete_level!: number;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}