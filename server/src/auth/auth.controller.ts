import {Body, Controller, Get, Post, UseGuards, Req, HttpCode} from '@nestjs/common';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth-guard';
import {InjectRepository} from "@nestjs/typeorm";
import {User} from "./entities/user.entity";
import {Repository} from "typeorm";
import { GoogleTokenDto } from './dto/google-token.dto';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        @InjectRepository(User) private userRepository: Repository<User>,
    ) {}

    @Post('google/token')
    @HttpCode(200)
    async googleToken(@Body() dto: GoogleTokenDto) {
        return this.authService.loginWithGoogle(dto);
    }

    @Post('refresh')
    @UseGuards(RefreshTokenGuard)
    refresh(@Req() req) {
        return this.authService.refreshTokens(req.user);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    async getProfile(@Req() req) {
        const userId = req.user.id;

        return await this.userRepository.findOne({
            where: { id: userId }
        });
    }

    @Post('logout')
    @UseGuards(JwtAuthGuard)
    @HttpCode(204)
    async logout(@Req() req) {
        await this.authService.logout(req.user.id);
        return { message: 'Logged out' };
    }
}