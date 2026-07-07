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
        exposedHeaders: ['ETag', 'Allow', 'Location', 'WWW-Authenticate', 'X-Provider-Sync', 'X-Provider-Sync-Error'],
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

    // content negotiation: 406 bei nicht unterstütztem vom client gefordertem format
    app.use((req, res, next) => {
        const accept = req.headers.accept;
        if (!accept || accept.includes('*/*')) return next();

        const isImageRoute = /\/monsters\/[^/]+\/image$/.test(req.path);
        const acceptable = isImageRoute
            ? ['image/*', 'image/webp']
            : ['application/json', 'application/hal+json', 'application/problem+json', 'application/*'];

        const requestedTypes = accept.split(',').map((t) => t.split(';')[0].trim().toLowerCase());
        const isAcceptable = requestedTypes.some((type) => acceptable.includes(type));

        if (!isAcceptable) {
            return res.status(406).contentType('application/problem+json').json({
                title: 'NOT ACCEPTABLE',
                status: 406,
                detail: `None of the requested media types (${accept}) are supported`,
                instance: req.originalUrl,
            });
        }

        next();
    });

    // middleware für 405 (+Allow-Header) statt 404 bei falscher methode auf existierendem Pfad
    app.use((req, res, next) => {
        const expressApp = app.getHttpAdapter().getInstance() as any;
        const router = expressApp.router ?? expressApp._router;
        
        const pathMatches = (pattern: string, actual: string): boolean => {
            const patternSegments = pattern.split('/').filter(Boolean);
            const actualSegments = actual.split('/').filter(Boolean);
            if (patternSegments.length !== actualSegments.length) return false;
            return patternSegments.every((segment, i) => segment.startsWith(':') || segment === actualSegments[i]);
        };

        const allowed = new Set<string>();
        for (const layer of router?.stack ?? []) {
            const pattern = layer.route?.path;
            if (typeof pattern !== 'string' || !pathMatches(pattern, req.path)) continue;
            for (const method of Object.keys(layer.route.methods)) {
                if (method !== '_all') allowed.add(method.toUpperCase());
            }
        }

        if (allowed.size > 0 && !allowed.has(req.method)) {
            res.setHeader('Allow', Array.from(allowed).join(', '));
            return res.status(405).contentType('application/problem+json').json({
                title: 'METHOD NOT ALLOWED',
                status: 405,
                detail: `${req.method} is not supported for this resource`,
                instance: req.originalUrl,
            });
        }

        next();
    });

    useContainer(app.select(AppModule), { fallbackOnErrors: true });

    await app.listen(process.env.PORT ?? 3000);
}
bootstrap();