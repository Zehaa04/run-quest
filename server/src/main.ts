import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { RefreshTokenGuard } from './auth/refresh-token.guard';
import session from 'express-session';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(
    session({
      secret: 'ichEsseGerneKaeskuchen',
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 1000 * 60 * 10,
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();