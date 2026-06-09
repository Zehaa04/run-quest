import { Controller, Get, Post, UseGuards, Req } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth-guard';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
    ) {}

    @Get()
    @UseGuards(AuthGuard('google'))
    async googleAuth(@Req() req) {
        // sends user to google to authenticate
    }

    @Get('callback')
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
    @UseGuards(JwtAuthGuard)
    getProfile(@Req() req) {
        return {
            message: 'You have access to the protected profile',
            user: req.user,
        };
    }
}