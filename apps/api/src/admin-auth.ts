import { timingSafeEqual } from 'node:crypto';
import type { RequestHandler } from 'express';

function safeEqual(provided: string, expected: string): boolean {
  const providedBuffer = Buffer.from(provided);
  const expectedBuffer = Buffer.from(expected);

  if (providedBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(providedBuffer, expectedBuffer);
}

// Admin routes need the shared passcode from ADMIN_PASSCODE, sent in
// X-Admin-Passcode. The MVP has no user accounts or sessions.
export const requireAdminPasscode: RequestHandler = (request, response, next) => {
  const expected = process.env.ADMIN_PASSCODE;

  if (!expected) {
    console.error('ADMIN_PASSCODE is not set; admin requests are rejected');
    response
      .status(401)
      .json({ error: { code: 'unauthorized', message: 'Admin passcode required' } });
    return;
  }

  const provided = request.get('x-admin-passcode');

  if (!provided || !safeEqual(provided, expected)) {
    response
      .status(401)
      .json({ error: { code: 'unauthorized', message: 'Admin passcode required' } });
    return;
  }

  next();
};
