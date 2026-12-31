// What keeps the demo safe on your own computer: who may call it, and what the page may load.
import type { IncomingMessage } from 'node:http';

export const MAX_BODY_BYTES = 64 * 1024;

export const SECURITY_HEADERS = {
  'content-security-policy': [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self' https://openrouter.ai https://tensorpass.app https://*.tensorpass.app",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    // Nothing may put this page in a frame, so nobody can trick a click on Approve.
    "frame-ancestors 'none'",
  ].join('; '),
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'cross-origin-resource-policy': 'same-origin',
};

/**
 * True for a request made to this computer by name, from this page or from no page at all.
 * The host check stops DNS rebinding, where another website points its own name at 127.0.0.1.
 */
export function isLocalRequest(headers: IncomingMessage['headers'], port: number): boolean {
  const { host, origin } = headers;
  if (host !== `localhost:${port}` && host !== `127.0.0.1:${port}`) return false;
  return origin === undefined || origin === `http://${host}`;
}
