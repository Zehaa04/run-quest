import {Controller, Get, Post, UseGuards, Req, HttpCode} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './guards/jwt-auth-guard';
import {InjectRepository} from "@nestjs/typeorm";
import {User} from "./entities/user.entity";
import {Repository} from "typeorm";

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        @InjectRepository(User) private userRepository: Repository<User>,
    ) {}

    @Get('login')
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