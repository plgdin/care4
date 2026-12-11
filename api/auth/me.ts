import type { VercelRequest, VercelResponse } from '@vercel/node';
import { currentSession, readAuthRecord } from '../../server/lib/auth';
import { methodNotAllowed, sendJson } from '../../server/lib/http';
import { storeIdFor } from '../../server/lib/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const session = currentSession(req);
  const storageConfigured = Boolean(storeIdFor('cms'));
  let configured = Boolean(process.env.ADMIN_PASSWORD);

  if (storageConfigured) {
    try {
      configured = Boolean(await readAuthRecord()) || configured;
    } catch {
      // Keep the ADMIN_PASSWORD result if the store cannot be read right now.
    }
  }

  return sendJson(res, 200, {
    authenticated: Boolean(session),
    configured,
    storageConfigured
  });
}
