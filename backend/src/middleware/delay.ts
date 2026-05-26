import { Request, Response, NextFunction } from 'express';

/**
 * Configurable async delay middleware.
 *
 * The challenge asks for "a mechanism of delay in API using parameter".
 * The client can pass ?delay=2000 (ms) on any request, OR send an
 * X-Api-Delay header. The middleware then awaits that many ms before
 * passing control to the next handler — which is what the Angular side
 * uses to demonstrate async/loading behaviour on dashboard load.
 *
 * For safety we clamp the delay between 0 and 10 seconds.
 */
export function configurableDelay(req: Request, _res: Response, next: NextFunction): void {
  const fromQuery = Number(req.query.delay);
  const fromHeader = Number(req.headers['x-api-delay']);
  const raw = !Number.isNaN(fromQuery) && fromQuery > 0
    ? fromQuery
    : !Number.isNaN(fromHeader) && fromHeader > 0
      ? fromHeader
      : 0;

  const ms = Math.min(Math.max(0, raw), 10_000);

  if (ms === 0) {
    next();
    return;
  }
  setTimeout(next, ms);
}
