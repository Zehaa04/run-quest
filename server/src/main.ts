import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { useContainer } from 'class-validator';
import {ProblemExceptionFilter} from "./common/problem-exception.filter";
import { computePayloadEtag } from "./common/etag";

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    
    // verhindert dass Express überall ETags setzt
    app.getHttpAdapter().getInstance().set('etag', false);

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });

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

    // setzt content-type für responses mit hypermedia (_links oder _embedded)
    app.use((req, res, next) => {
        const originalJson = res.json.bind(res);
        res.json = function(data) {
            if (data && (data._links || data._embedded)) {
                res.type('application/hal+json');
            }
            return originalJson(data);
        };
        next();
    });
    
    // nur antworten die explizit per Cache-Control public martiert wurden erhalten etag + conditional get
    app.use((req, res, next) => {
        const originalJson = res.json.bind(res);
        res.json = function (data) {
            const cacheControl = res.getHeader('Cache-Control');
            const isPublic = req.method === 'GET' && typeof cacheControl === 'string' && cacheControl.includes('public');

            if (isPublic) {
                const etag = computePayloadEtag(data);
                res.setHeader('ETag', etag);

                if (req.headers['if-none-match'] === etag) {
                    res.status(304);
                    return res.end();
                }
            }

            return originalJson(data);
        };
        next();
    });

    useContainer(app.select(AppModule), { fallbackOnErrors: true });

    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();