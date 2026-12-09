import Resolver from '@forge/resolver';
import { addNote, getNotes, resolveNote as resolveStoredNote, upsertIndexEntry } from './lib/store';
import { buildBriefText, normalizeKind, summarizeNote } from './lib/format';
import { fetchIssue, fetchDisplayName, siteUrlFromSelf } from './lib/jira';
import { pushNote } from './lib/graph';

const resolver = new Resolver();

function issueFromContext(req) {
  const ext = (req && req.context && req.context.extension) || {};
  const issue = ext.issue || {};
  return { issueId: issue.id ? String(issue.id) : '', issueKey: issue.key || '' };
}

resolver.define('getBrief', async (req) => {
  const { issueId, issueKey } = issueFromContext(req);
  if (!issueId) return { ok: false, error: 'This panel needs to run on a Jira issue.' };

  const issue = await fetchIssue(issueKey);
  const siteUrl = siteUrlFromSelf(issue && issue.self);
  const notes = await getNotes(issueId);
  const brief = buildBriefText(issueKey, notes, issue);
  if (notes.length) {
    await upsertIndexEntry({
      issueId,
      issueKey,
      projectKey: issue ? issue.projectKey : '',
      siteUrl,
    });
  }
  return {
    ok: true,
    issueKey,
    summary: issue ? issue.summary : '',
    status: issue ? issue.status : '',
    headline: brief.headline,
    counts: brief.counts,
    resolved: brief.resolved,
    text: brief.text,
    notes: notes.map(summarizeNote),
  };
});

resolver.define('addNote', async (req) => {
  const { issueId, issueKey } = issueFromContext(req);
  const payload = (req && req.payload) || {};
  const text = String(payload.text || '').trim();
  const kind = normalizeKind(payload.kind);
  if (!issueId) return { ok: false, error: 'This panel needs to run on a Jira issue.' };
  if (!text) return { ok: false, error: 'Write the context first.' };

  const issue = await fetchIssue(issueKey);
  const siteUrl = siteUrlFromSelf(issue && issue.self);
  const author = await fetchDisplayName(req.context.accountId);
  const note = await addNote({
    issueId,
    issueKey,
    projectKey: issue ? issue.projectKey : '',
    siteUrl,
    kind,
    text,
    author,
  });
  const graph = await pushNote(note, issueKey, siteUrl);
  return { ok: true, note: summarizeNote(note), graph };
});

resolver.define('resolveNote', async (req) => {
  const { issueId, issueKey } = issueFromContext(req);
  const payload = (req && req.payload) || {};
  if (!issueId) return { ok: false, error: 'This panel needs to run on a Jira issue.' };
  const issue = await fetchIssue(issueKey);
  const siteUrl = siteUrlFromSelf(issue && issue.self);
  const note = await resolveStoredNote(issueId, String(payload.noteId || ''));
  if (!note) return { ok: false, error: 'That note no longer exists.' };
  await pushNote(note, issueKey, siteUrl);
  return { ok: true, note: summarizeNote(note) };
});

export const handler = resolver.getDefinitions();
