import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/auth/entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async removeOwnUser(authenticatedUserId: number, userId: number): Promise<void> {
    if (authenticatedUserId !== userId) {
      throw new ForbiddenException('You can only delete your own user');
    }

    const result = await this.userRepository.delete(userId);

    if (result.affected === 0) {
      throw new NotFoundException('User not found');
    }
  }
}
