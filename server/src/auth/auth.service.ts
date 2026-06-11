import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThan, Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import * as bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import { GoogleTokenDto } from './dto/google-token.dto';

export interface LoginResponse {
    access_token: string;
    refresh_token: string;
    user: Partial<User>;
}

@Injectable()
export class AuthService {
    private googleClient: OAuth2Client;

    constructor(
        private jwtService: JwtService,
        @InjectRepository(User) private userRepository: Repository<User>,
        @InjectRepository(RefreshToken) private refreshTokenRepository: Repository<RefreshToken>,
    ) {
        this.googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
    }

    async loginWithGoogle(dto: GoogleTokenDto): Promise<LoginResponse> {
        const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                client_id: process.env.GOOGLE_CLIENT_ID!,
                client_secret: process.env.GOOGLE_CLIENT_SECRET!,
                code: dto.code,
                code_verifier: dto.code_verifier,
                redirect_uri: dto.redirect_uri,
                grant_type: 'authorization_code',
            }),
        });

        if (!tokenRes.ok) {
            const err = await tokenRes.text();
            throw new UnauthorizedException(`Google token exchange failed: ${err}`);
        }

        const tokenData: { id_token: string } = await tokenRes.json();

        const ticket = await this.googleClient.verifyIdToken({
            idToken: tokenData.id_token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
            throw new UnauthorizedException('Invalid id_token');
        }

        let user = await this.userRepository.findOne({ where: { email: payload.email } });
        if (!user) {
            user = this.userRepository.create({
                email: payload.email,
                first_name: payload.given_name,
                last_name: payload.family_name,
                picture: payload.picture,
            });
            await this.userRepository.save(user);
        }

        return this.login(user);
    }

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
        const refreshToken = this.refreshTokenRepository.create({
            user: {id: user.id},
            hashed_token: hashedRefreshToken,
            expires_at: expiresAt,
            provider: 'local'
        });
        await this.refreshTokenRepository.save(refreshToken);

        return {
            access_token,
            refresh_token,
            user: { id: user.id, email: user.email, first_name: user.first_name, picture: user.picture },
        };
    }

    async refreshTokens(user: any): Promise<LoginResponse> {
        const { refreshToken } = user;
        const validTokens = await this.refreshTokenRepository.find({
            where: {
                user: {id: user.sub},
                provider: 'local',
                expires_at: MoreThan(new Date()),
            },
        });

        let token: RefreshToken | null = null;
        for (const dbToken of validTokens) {
            const isMatch = await bcrypt.compare(refreshToken, dbToken.hashed_token);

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
        token.expires_at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 23, 59, 59, 999);
        token.hashed_token = hashedNewRefreshToken;
        await this.refreshTokenRepository.save(token);

        const userEntity = await this.userRepository.findOne({ where: { id: user.sub } });

        return {
            access_token: newAccessToken,
            refresh_token: newRefreshToken,
            user: {
                id: userEntity!.id,
                email: userEntity!.email,
                first_name: userEntity?.first_name,
                picture: userEntity?.picture
            },
        };
    }

    async logout(userId: number) {
        await this.refreshTokenRepository.delete({
            provider: 'local',
            user: { id: userId }
        });
    }
}