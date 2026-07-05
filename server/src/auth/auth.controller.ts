import {Body, Controller, Post, UseGuards, Req, HttpCode} from '@nestjs/common';
import { toResource } from 'src/common/hypermedia';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { AuthService, LoginResponse } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth-guard';
import { GoogleTokenDto } from './dto/google-token.dto';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
    ) {}

    @Post('token')
    @HttpCode(200)
    async googleToken(@Body() dto: GoogleTokenDto) {
        const login = await this.authService.loginWithGoogle(dto);

        return this.toLoginResource(login, '/auth/token');
    }

    @Post('refresh')
    @UseGuards(RefreshTokenGuard)
    @HttpCode(200)
    async refresh(@Req() req) {
        const login = await this.authService.refreshTokens(req.user);

        return this.toLoginResource(login, '/auth/refresh');
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @HttpCode(204)
    async logout(@Req() req) {
        await this.authService.logout(req.user.id);
    }

    private toLoginResource(login: LoginResponse, self: string) {
        return toResource(login, {
            self,
            profile: '/users/me',
            refresh: { href: '/auth/refresh', method: 'POST' },
            logout: { href: '/auth/logout', method: 'POST' },
            characters: '/characters',
            activities: '/activities',
            integrations: '/integrations/authorization',
        });
    }
}
