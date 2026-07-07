import { createHash } from 'crypto';
import { Request, Response } from 'express';

export function computePayloadEtag(payload: unknown): string {
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex');
  return `"${hash}"`;
}

export function handleConditionalGet(req: Request, res: Response, etag: string): boolean {
  res.setHeader('ETag', etag);
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return true;
  }
  return false;
}

export function computeEntityEtag(entity: { id: string | number; updated_at: Date | string }): string {
  return `"${entity.id}-${new Date(entity.updated_at).getTime()}"`;
}
