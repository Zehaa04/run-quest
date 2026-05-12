import { Controller, Get, Post, UseGuards, Req, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenGuard } from './refresh-token.guard';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private jwtService: JwtService
    ) {}

    @Get('google')
    @UseGuards(AuthGuard('google'))
    async googleAuth(@Req() req) {
        // schickt user für auth zu google
    }

    @Get('google/callback')
    @UseGuards(AuthGuard('google'))
    googleAuthRedirect(@Req() req) {
        const user = req.user;
        return this.authService.login(user);
    }

    @Post('refresh')
    @UseGuards(RefreshTokenGuard)
    refresh(@Req() req) {
        return this.authService.refreshTokens(req.user);
    }

    @Get('profile')
    @UseGuards(AuthGuard('jwt'))
    getProfile(@Req() req) {
        return {
            message: 'Du hast Zugriff auf das geschützte Profil!',
            user: req.user,
        };
    }
}