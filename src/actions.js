import { addNote, getNotes, getIndex, resolveNote as resolveStoredNote, findIssueRef } from './lib/store';
import { buildBriefText, normalizeIssueKey, normalizeKind, summarizeNote } from './lib/format';
import { fetchIssue, siteUrlFromSelf } from './lib/jira';
import { pushNote } from './lib/graph';

async function resolveTarget(issueKey) {
  const issue = await fetchIssue(issueKey);
  if (issue) {
    return { issue, issueId: issue.id, siteUrl: siteUrlFromSelf(issue.self), projectKey: issue.projectKey };
  }
  const ref = await findIssueRef(issueKey);
  if (ref) return { issue: null, issueId: ref.issueId, siteUrl: ref.siteUrl, projectKey: ref.projectKey };
  return null;
}

export async function getIssueBrief(payload) {
  const issueKey = normalizeIssueKey(payload && payload.issueKey);
  if (!issueKey) return { ok: false, error: 'issueKey is required, for example PROJ-123.' };

  const target = await resolveTarget(issueKey);
  if (!target) {
    return { ok: false, error: `I could not find Jira issue ${issueKey}. Check the key and try again.` };
  }
  const notes = await getNotes(target.issueId);
  const brief = buildBriefText(issueKey, notes, target.issue);
  const result = {
    ok: true,
    issueKey,
    summary: target.issue ? target.issue.summary : '',
    status: target.issue ? target.issue.status : '',
    headline: brief.headline,
    counts: brief.counts,
    resolved: brief.resolved,
    text: brief.text,
    notes: notes.map(summarizeNote),
  };
  return result;
}

export async function searchContext(payload) {
  const query = String((payload && payload.query) || '').trim().toLowerCase();
  const projectKey = normalizeIssueKey(payload && payload.projectKey);
  if (!query) return { ok: false, error: 'query is required.' };

  const idx = await getIndex();
  const matches = [];
  for (const entry of idx) {
    if (projectKey && entry.projectKey && entry.projectKey.toUpperCase() !== projectKey) continue;
    const notes = await getNotes(entry.issueId);
    for (const note of notes) {
      const haystack = `${note.text} ${note.kind} ${entry.issueKey}`.toLowerCase();
      if (haystack.includes(query)) {
        matches.push({ issueKey: entry.issueKey, ...summarizeNote(note) });
      }
      if (matches.length >= 25) break;
    }
    if (matches.length >= 25) break;
  }

  const lines = matches.length
    ? matches.map((m) => `[${m.kind}] ${m.issueKey}: ${m.text}`)
    : [`No baton notes match "${query}".`];

  return {
    ok: true,
    query,
    count: matches.length,
    text: lines.join('\n'),
    matches,
  };
}

export async function logNote(payload) {
  const issueKey = normalizeIssueKey(payload && payload.issueKey);
  const text = String((payload && payload.text) || '').trim();
  const kind = normalizeKind(payload && payload.kind);
  if (!issueKey) return { ok: false, error: 'issueKey is required, for example PROJ-123.' };
  if (!text) return { ok: false, error: 'text is required.' };

  const target = await resolveTarget(issueKey);
  if (!target) return { ok: false, error: `I could not find Jira issue ${issueKey}.` };

  const note = await addNote({
    issueId: target.issueId,
    issueKey,
    projectKey: target.projectKey,
    siteUrl: target.siteUrl,
    kind,
    text,
    author: { accountId: 'agent', displayName: 'Rovo agent' },
  });
  const graph = await pushNote(note, issueKey, target.siteUrl);
  return {
    ok: true,
    issueKey,
    note: summarizeNote(note),
    graph,
    text: `Recorded a ${kind} on ${issueKey}: ${text}`,
  };
}

export async function resolveNote(payload) {
  const issueKey = normalizeIssueKey(payload && payload.issueKey);
  const noteId = String((payload && payload.noteId) || '').trim();
  if (!issueKey || !noteId) return { ok: false, error: 'issueKey and noteId are required.' };

  const target = await resolveTarget(issueKey);
  if (!target) return { ok: false, error: `I could not find Jira issue ${issueKey}.` };

  const note = await resolveStoredNote(target.issueId, noteId);
  if (!note) return { ok: false, error: `No note ${noteId} on ${issueKey}.` };
  const graph = await pushNote(note, issueKey, target.siteUrl);
  return { ok: true, issueKey, note: summarizeNote(note), graph, text: `Resolved note ${noteId} on ${issueKey}.` };
}
