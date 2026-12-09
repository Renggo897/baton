import Resolver from '@forge/resolver';
import { getIndex, getNotes, getConnection } from './lib/store';
import { KIND_LABEL, countByKind, summarizeNote } from './lib/format';

const resolver = new Resolver();

resolver.define('getLedger', async (req) => {
  const payload = (req && req.payload) || {};
  const query = String(payload.query || '').trim().toLowerCase();
  const kindFilter = String(payload.kind || '').trim().toLowerCase();

  const idx = await getIndex();
  const issues = [];
  let totalNotes = 0;

  for (const entry of idx) {
    const notes = await getNotes(entry.issueId);
    const active = notes.filter((n) => n.status !== 'resolved');
    totalNotes += active.length;
    const filtered = active.filter((n) => {
      if (kindFilter && n.kind !== kindFilter) return false;
      if (!query) return true;
      return `${n.text} ${n.kind} ${entry.issueKey}`.toLowerCase().includes(query);
    });
    if (filtered.length === 0) continue;
    issues.push({
      issueKey: entry.issueKey,
      projectKey: entry.projectKey || '',
      url: entry.siteUrl ? `${entry.siteUrl}/browse/${entry.issueKey}` : '',
      counts: countByKind(notes),
      notes: filtered.map(summarizeNote),
    });
  }

  issues.sort((a, b) => b.notes.length - a.notes.length);
  const connection = await getConnection();

  return {
    ok: true,
    query: payload.query || '',
    kind: kindFilter,
    totalNotes,
    issueCount: issues.length,
    graphConnected: Boolean(connection && connection.connectionId),
    issues: issues.slice(0, 40),
  };
});

export const handler = resolver.getDefinitions();
