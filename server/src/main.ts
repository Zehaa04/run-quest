import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { useContainer } from 'class-validator';
import {ProblemExceptionFilter} from "./common/problem-exception.filter";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.enableCors({
        origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
        credentials: true,
    });

    app.useGlobalPipes(new ValidationPipe({
        whitelist: true, // autoremove non dto fields
        forbidNonWhitelisted: true,
        transform: true, // auto cast
    }));

    app.useGlobalFilters(new ProblemExceptionFilter());

    useContainer(app.select(AppModule), { fallbackOnErrors: true });

    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();