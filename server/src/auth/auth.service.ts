import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { User } from './user.entity';
import { RefreshTokenEntity } from './refresh-token.entity';
import * as bcrypt from 'bcrypt';

export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    user: Partial<User>;
}

@Injectable()
export class AuthService {
    constructor(
        private jwtService: JwtService,
        @InjectRepository(User) private userRepository: Repository<User>,
        @InjectRepository(RefreshTokenEntity) private refreshTokenRepository: Repository<RefreshTokenEntity>,
    ) { }

    async login(user: User): Promise<LoginResponse> {
        const existingUser = await this.userRepository.findOne({ where: { email: user.email } });
        if (!existingUser) {
            await this.userRepository.save(user);
        }

        const payload = { sub: user.id, email: user.email };

        const access_token = this.jwtService.sign(payload, { expiresIn: '15m' });
        const refresh_token = this.jwtService.sign(payload, { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET });

        const now = new Date();
        const expiresAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 23, 59, 59, 999);
        
        const hashedRefreshToken = await bcrypt.hash(refresh_token, 10);
        const refreshTokenEntity = this.refreshTokenRepository.create({
            userId: user.id,
            hashedToken: hashedRefreshToken,
            expiresAt,
            provider: 'local'
        });
        await this.refreshTokenRepository.save(refreshTokenEntity);

        return {
            access_token,
            refresh_token,
            user: { id: user.id, email: user.email, firstName: user.firstName, picture: user.picture },
        };
    }

    async refreshTokens(user: any): Promise<LoginResponse> {
        const { refreshToken } = user;
        const validTokens = await this.refreshTokenRepository.find({
            where: {
                userId: user.sub,
                provider: 'local',
                expiresAt: MoreThan(new Date()),
            },
        });

        let token: RefreshTokenEntity | null = null;
        for (const dbToken of validTokens) {
            const isMatch = await bcrypt.compare(refreshToken, dbToken.hashedToken);

            if (isMatch) {
                token = dbToken;
                break;
            }
        }

        if (!token) {
            throw new UnauthorizedException('Invalid refresh token');
        }
        
        const payload = { sub: user.sub, email: user.email };
        const newAccessToken = this.jwtService.sign(payload, { expiresIn: '15m' });
        const newRefreshToken = this.jwtService.sign(payload, { expiresIn: '7d', secret: process.env.JWT_REFRESH_SECRET });

        const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, 10);
        const now = new Date();
        token.expiresAt = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 23, 59, 59, 999);
        token.hashedToken = hashedNewRefreshToken;
        await this.refreshTokenRepository.save(token);

        const userEntity = await this.userRepository.findOne({ where: { id: user.sub } });

        return {
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
            user: {
                id: userEntity!.id,
                email: userEntity!.email,
                firstName: userEntity?.firstName,
                picture: userEntity?.picture
            },
        };
    }
}