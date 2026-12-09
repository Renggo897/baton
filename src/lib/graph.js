import { graph } from '@forge/teamwork-graph';
import { getConnection, getIndex, getNotes } from './store';
import { KIND_LABEL, normalizeKind } from './format';
import { issueUrl } from './jira';

const MAX_BATCH = 50;

export function toGraphObject(note, issueKey, siteUrl) {
  const kind = normalizeKind(note.kind);
  const label = KIND_LABEL[kind] || kind;
  const text = String(note.text || '');
  const head = text.length > 90 ? `${text.slice(0, 87)}...` : text;
  const status = note.status === 'resolved' ? ' (resolved)' : '';
  return {
    schemaVersion: '1.0',
    id: `baton-note-${note.id}`,
    updateSequenceNumber: Number(note.updatedAt || note.createdAt || Date.now()),
    displayName: `${label}${status}: ${head} [${issueKey}]`,
    description: text,
    url: issueUrl(issueKey, siteUrl) || `https://example.invalid/browse/${issueKey}`,
    createdAt: new Date(note.createdAt || Date.now()).toISOString(),
    lastUpdatedAt: new Date(note.updatedAt || note.createdAt || Date.now()).toISOString(),
    permissions: [
      {
        accessControls: [{ principals: [{ type: 'ATLASSIAN_WORKSPACE' }] }],
      },
    ],
    'atlassian:document': {
      type: { category: 'PAGE' },
      content: { mimeType: 'text/plain', text },
      labels: ['baton', kind, issueKey],
      extractedText: `${label} on ${issueKey}: ${text}`,
    },
  };
}

export async function pushObjects(objects) {
  const conn = await getConnection();
  if (!conn || !conn.connectionId) return { ok: false, reason: 'no-connection' };
  let batches = 0;
  for (let i = 0; i < objects.length; i += MAX_BATCH) {
    const batch = objects.slice(i, i + MAX_BATCH);
    await graph.setObjects({ objects: batch, connectionId: conn.connectionId });
    batches += 1;
  }
  return { ok: true, batches };
}

export async function pushNote(note, issueKey, siteUrl) {
  try {
    return await pushObjects([toGraphObject(note, issueKey, siteUrl)]);
  } catch (e) {
    console.error('baton graph push failed', e && e.message ? e.message : e);
    return { ok: false, reason: 'error' };
  }
}

export async function syncAllNotes() {
  const idx = await getIndex();
  const objects = [];
  for (const entry of idx) {
    const notes = await getNotes(entry.issueId);
    for (const note of notes) {
      objects.push(toGraphObject(note, entry.issueKey, entry.siteUrl));
    }
  }
  if (objects.length === 0) return { ok: true, count: 0 };
  const res = await pushObjects(objects);
  return { ...res, count: objects.length };
}
