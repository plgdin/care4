import type { VercelRequest, VercelResponse } from '@vercel/node';
import { currentSession } from '../../server/lib/auth';
import { methodNotAllowed, sendJson } from '../../server/lib/http';
import { isStorageReady, isSupabaseConfigured } from '../../server/lib/supabase';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);

  const configured = isSupabaseConfigured();
  const [session, storageConfigured] = await Promise.all([
    currentSession(req, res),
    configured ? isStorageReady() : Promise.resolve(false)
  ]);

  return sendJson(res, 200, {
    authenticated: Boolean(session),
    configured,
    storageConfigured
  });
}
