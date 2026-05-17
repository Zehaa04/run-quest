// src/integrations/strava/strava-token.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshTokenEntity } from '../../auth/refresh-token.entity';
import { User } from '../../auth/user.entity';
import * as crypto from 'crypto';

@Injectable()
export class StravaTokenService {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private refreshTokenRepository: Repository<RefreshTokenEntity>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  private stravaMetadata: Map<number, { 
    accessToken: string; 
    athleteData: any 
  }> = new Map();

  async saveStravaToken(tokenData: any, userIdFromJwt: number): Promise<{ user: User; token: RefreshTokenEntity }> {
    const athlete = tokenData.athlete;
    
    let user = await this.userRepository.findOne({ 
      where: { id: userIdFromJwt }
    });
    
    if (!user) {
      throw new Error(`User with ID ${userIdFromJwt} not found. Please login first.`);
    }
    
    user.firstName = athlete.firstname;
    user.lastName = athlete.lastname;
    user.picture = athlete.profile;
    await this.userRepository.save(user);
    //console.log(`✏️ User aktualisiert: ID ${user.id} - ${user.firstName} ${user.lastName} mit Strava verbunden`);

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + tokenData.expires_in);

    let stravaToken = await this.refreshTokenRepository.findOne({
      where: { 
        userId: user.id, 
        provider: 'strava' 
      }
    });

    const hashedRefreshToken = crypto
      .createHash('sha256')
      .update(tokenData.refresh_token)
      .digest('hex');

    if (!stravaToken) {
      stravaToken = this.refreshTokenRepository.create({
        userId: user.id,
        provider: 'strava',
        hashedToken: hashedRefreshToken,
        expiresAt: expiresAt,
      });
    } else {
      stravaToken.hashedToken = hashedRefreshToken;
      stravaToken.expiresAt = expiresAt;
    }

    const savedToken = await this.refreshTokenRepository.save(stravaToken);
    
    await this.storeStravaMetadata(user.id, {
      accessToken: tokenData.access_token,
      athleteData: tokenData.athlete
    });
    
    return { user, token: savedToken };
  }

  async storeStravaMetadata(userId: number, metadata: any): Promise<void> {
    this.stravaMetadata.set(userId, metadata);
  }

  async getStravaMetadata(userId: number): Promise<{ 
    accessToken: string; 
    athleteData: any 
  } | undefined> {
    return this.stravaMetadata.get(userId);
  }

  async getRefreshToken(userId: number): Promise<RefreshTokenEntity | null> {
    return await this.refreshTokenRepository.findOne({
      where: { 
        userId: userId, 
        provider: 'strava' 
      }
    });
  }

  async isTokenValid(userId: number): Promise<boolean> {
    const token = await this.getRefreshToken(userId);
    if (!token) return false;
    return token.expiresAt > new Date();
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async getAllStravaTokens(): Promise<RefreshTokenEntity[]> {
    return await this.refreshTokenRepository.find({
      where: { provider: 'strava' }
    });
  }
}