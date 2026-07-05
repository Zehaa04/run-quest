import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class ProblemExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();
        const req = ctx.getRequest<Request>();

        const status = exception instanceof HttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;

        const exceptionResponse = exception instanceof HttpException
            ? exception.getResponse()
            : null;

        const detail = typeof exceptionResponse === 'string'
            ? exceptionResponse
            : (exceptionResponse as any)?.message;

        if (status === HttpStatus.UNAUTHORIZED) {
            res.setHeader('WWW-Authenticate', 'Bearer');
        }

        res.status(status).contentType('application/problem+json').json({
            title: HttpStatus[status].replace(/_/g, ' '),
            status,
            detail: Array.isArray(detail) ? detail.join(', ') : detail,
            instance: req.url,
        });
    }
}