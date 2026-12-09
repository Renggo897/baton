import { kvs } from '@forge/kvs';

const INDEX_KEY = 'baton:index';
export const CONN_KEY = 'baton:graph-connection';

const notesKey = (issueId) => `baton:notes:${issueId}`;

export async function getNotes(issueId) {
  const notes = await kvs.get(notesKey(issueId));
  return Array.isArray(notes) ? notes : [];
}

export async function saveNotes(issueId, notes) {
  await kvs.set(notesKey(issueId), notes);
}

export async function getIndex() {
  const idx = await kvs.get(INDEX_KEY);
  return Array.isArray(idx) ? idx : [];
}

export async function upsertIndexEntry(entry) {
  const idx = await getIndex();
  const found = idx.find((e) => e.issueId === String(entry.issueId));
  if (found) {
    found.issueKey = entry.issueKey;
    found.projectKey = entry.projectKey || found.projectKey;
    found.siteUrl = entry.siteUrl || found.siteUrl;
  } else {
    idx.push({
      issueId: String(entry.issueId),
      issueKey: entry.issueKey,
      projectKey: entry.projectKey || '',
      siteUrl: entry.siteUrl || '',
    });
  }
  await kvs.set(INDEX_KEY, idx);
}

export function newNoteId() {
  return `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export async function addNote({ issueId, issueKey, projectKey, siteUrl, kind, text, author }) {
  const now = Date.now();
  const note = {
    id: newNoteId(),
    kind,
    text: String(text || '').trim(),
    status: 'active',
    createdAt: now,
    updatedAt: now,
    author: author || null,
  };
  const notes = await getNotes(issueId);
  notes.unshift(note);
  await saveNotes(issueId, notes);
  await upsertIndexEntry({ issueId, issueKey, projectKey, siteUrl });
  return note;
}

export async function resolveNote(issueId, noteId) {
  const notes = await getNotes(issueId);
  const note = notes.find((n) => n.id === noteId);
  if (!note) return null;
  note.status = 'resolved';
  note.updatedAt = Date.now();
  await saveNotes(issueId, notes);
  return note;
}

export async function findIssueRef(issueKey) {
  const idx = await getIndex();
  return idx.find((e) => e.issueKey === issueKey) || null;
}

export async function getConnection() {
  return (await kvs.get(CONN_KEY)) || null;
}

export async function setConnection(value) {
  await kvs.set(CONN_KEY, value);
}

export async function clearConnection() {
  await kvs.delete(CONN_KEY);
}
