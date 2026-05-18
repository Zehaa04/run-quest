import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { RefreshTokenEntity } from './refresh-token.entity';
import { Character } from 'src/characters/entities/character.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column({ nullable: true })
  firstName?: string;

  @Column({ nullable: true })
  lastName?: string;

  @Column({ nullable: true })
  picture?: string;

  @OneToMany(() => RefreshTokenEntity, token => token.user)
  refreshTokens!: RefreshTokenEntity[];

  @OneToMany(() => Character, character => character.userId)
  characters!: Character[];
}