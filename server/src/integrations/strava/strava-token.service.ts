import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RefreshToken } from '../../auth/refresh-token.entity';
import { User } from '../../auth/user.entity';
import * as crypto from 'crypto';

@Injectable()
export class StravaTokenService {
  private readonly ENCRYPTION_KEY: string;
  private readonly IV_LENGTH = 16;

  private accessTokenCache: Map<number, { token: string; expiresAt: Date }> = new Map();

  constructor(
    @InjectRepository(RefreshToken) private refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET must be set');
    }
    
    this.ENCRYPTION_KEY = crypto
      .createHash('sha256')
      .update(jwtSecret)
      .digest('hex');
    
    console.log('Encryption key generated from JWT_SECRET');
  }

  private encrypt(text: string): string {
    const iv = crypto.randomBytes(this.IV_LENGTH);
    const cipher = crypto.createCipheriv(
      'aes-256-cbc',
      Buffer.from(this.ENCRYPTION_KEY, 'hex'),
      iv
    );
    let encrypted = cipher.update(text, 'utf8');
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  }

  private decrypt(text: string): string {
    const textParts = text.split(':');
    if (textParts.length < 2) {
      throw new Error('Invalid encrypted text format');
    }
    
    const ivHex = textParts[0];
    const encryptedTextHex = textParts.slice(1).join(':');
    
    if (!ivHex || !encryptedTextHex) {
      throw new Error('Invalid encrypted text format');
    }
    
    const iv = Buffer.from(ivHex, 'hex');
    const encryptedText = Buffer.from(encryptedTextHex, 'hex');
    const decipher = crypto.createDecipheriv(
      'aes-256-cbc',
      Buffer.from(this.ENCRYPTION_KEY, 'hex'),
      iv
    );
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  }

  private cacheAccessToken(userId: number, accessToken: string, expiresIn: number): void {
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);
    this.accessTokenCache.set(userId, { token: accessToken, expiresAt });
  }

  private getCachedAccessToken(userId: number): string | null {
    const cached = this.accessTokenCache.get(userId);
    if (!cached) return null;
    
    if (cached.expiresAt > new Date()) {
      return cached.token;
    }
    
    this.accessTokenCache.delete(userId);
    return null;
  }

  async saveStravaToken(tokenData: any, userIdFromJwt: number): Promise<{ user: User; token: RefreshToken }> {
    const athlete = tokenData.athlete;
    
    let user = await this.userRepository.findOne({ 
      where: { id: userIdFromJwt }
    });
    
    if (!user) {
      throw new Error(`User with ID ${userIdFromJwt} not found. Please login first.`);
    }

    if (!user.strava_id && athlete.id) {
      user.strava_id = athlete.id;
      await this.userRepository.save(user);
    }
    
    if (!user.first_name && athlete.firstname) {
      user.first_name = athlete.firstname;
      user.last_name = athlete.lastname;
      user.picture = athlete.profile;
      await this.userRepository.save(user);
    }

    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + tokenData.expires_in);

    let stravaToken = await this.refreshTokenRepository.findOne({
      where: {
        user: { id: user.id },
        provider: 'strava' 
      }
    });

    const encryptedRefreshToken = this.encrypt(tokenData.refresh_token);

    if (!stravaToken) {
      stravaToken = this.refreshTokenRepository.create({
        user: { id: user.id },
        provider: 'strava',
        hashed_token: encryptedRefreshToken,
        expires_at: expiresAt,
      });
    } else {
      stravaToken.hashed_token = encryptedRefreshToken;
      stravaToken.expires_at = expiresAt;
    }

    const savedToken = await this.refreshTokenRepository.save(stravaToken);
    
    this.cacheAccessToken(user.id, tokenData.access_token, tokenData.expires_in);
    
    return { user, token: savedToken };
  }

  async getStravaTokens(userId: number): Promise<{ accessToken: string | null; refreshToken: string | null }> {
    let accessToken = this.getCachedAccessToken(userId);
    
    if (!accessToken) {
      const refreshTokenRecord = await this.refreshTokenRepository.findOne({
        where: {
          user: { id: userId },
          provider: 'strava'
        }
      });
      
      if (!refreshTokenRecord || !refreshTokenRecord.hashed_token) {
        return { accessToken: null, refreshToken: null };
      }
      
      const refreshToken = this.decrypt(refreshTokenRecord.hashed_token);
      return { accessToken: null, refreshToken };
    }
    
    return { accessToken, refreshToken: null };
  }

  async updateAccessTokenInCache(userId: number, newAccessToken: string, expiresIn: number): Promise<void> {
    this.cacheAccessToken(userId, newAccessToken, expiresIn);
  }

  async updateRefreshToken(userId: number, newRefreshToken: string, expiresIn: number): Promise<void> {
    const token = await this.refreshTokenRepository.findOne({
      where: {
        user: { id: userId},
        provider: 'strava'
      }
    });
    
    if (!token) {
      throw new Error('No Strava token found for user');
    }
    
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expiresIn);
    
    token.hashed_token = this.encrypt(newRefreshToken);
    token.expires_at = expiresAt;
    
    await this.refreshTokenRepository.save(token);
  }

  async getRefreshTokenRecord(userId: number): Promise<RefreshToken | null> {
    return await this.refreshTokenRepository.findOne({
      where: {
        user: { id: userId},
        provider: 'strava'
      }
    });
  }

  async isStravaConnected(userId: number): Promise<boolean> {
    const token = await this.refreshTokenRepository.findOne({
      where: {
        user: { id: userId},
        provider: 'strava'
      }
    });
    return !!token;
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return await this.userRepository.findOne({ where: { email } });
  }

  async getAllStravaTokens(): Promise<RefreshToken[]> {
    return await this.refreshTokenRepository.find({
      where: { provider: 'strava' }
    });
  }
}