import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class RefreshToken {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, user => user.refresh_tokens)
    user!: User;

    @Column({ default: 'unkown' })
    provider!: string;

    @Column()
    hashed_token!: string;

    @Column()
    expires_at!: Date;

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}