import { User } from 'src/auth/user.entity';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';

@Entity()
export class Character {
  @PrimaryGeneratedColumn()
  id!: number;
  
  @Column()
  userId!: number;
  
  @ManyToOne(() => User, user => user.characters)
  user!: User;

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