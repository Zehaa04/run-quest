import { CanActivate, Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class DevOnlyGuard implements CanActivate {
    canActivate(): boolean {
        if (process.env.NODE_ENV === 'production') {
            throw new ForbiddenException('Not available in production');
        }
        return true;
    }
}