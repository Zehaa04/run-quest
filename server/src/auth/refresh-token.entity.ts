import { Entity, PrimaryGeneratedColumn, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity('refresh_tokens')
export class RefreshTokenEntity {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    userId!: number;

    @Column({ default: 'unkown'})
    provider!: string;

    @ManyToOne(() => User, user => user.refreshTokens)
    @JoinColumn({ name: 'userId' })
    user!: User;

    @Column()
    hashedToken!: string;

    @Column()
    expiresAt!: Date;

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    createdAt!: Date;
}