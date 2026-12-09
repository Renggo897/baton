import { setConnection, clearConnection } from './lib/store';
import { syncAllNotes } from './lib/graph';

export async function onConnectionChange(payload) {
  const body = (payload && payload.body) || payload || {};
  const action = body.action;
  const connectionId = body.connectionId;
  const name = body.name;

  if (action === 'DELETED') {
    await clearConnection();
    return { ok: true, action };
  }

  if (connectionId) {
    await setConnection({ connectionId, name: name || 'Baton', updatedAt: Date.now() });
  }

  let sync = { ok: false, reason: 'skipped' };
  if (action === 'CREATED') {
    try {
      sync = await syncAllNotes();
    } catch (e) {
      console.error('baton initial sync failed', e && e.message ? e.message : e);
      sync = { ok: false, reason: 'error' };
    }
  }
  return { ok: true, action, sync };
}
