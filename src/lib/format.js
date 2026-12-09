export const KINDS = ['decision', 'constraint', 'risk', 'gotcha', 'owner'];

export const KIND_LABEL = {
  decision: 'Decision',
  constraint: 'Constraint',
  risk: 'Risk',
  gotcha: 'Gotcha',
  owner: 'Owner',
};

export function normalizeKind(value) {
  const k = String(value || '').trim().toLowerCase();
  return KINDS.includes(k) ? k : 'decision';
}

export function normalizeIssueKey(value) {
  return String(value || '').trim().toUpperCase();
}

const PRIORITY = { risk: 0, gotcha: 1, constraint: 2, decision: 3, owner: 4 };

export function activeNotes(notes) {
  return (notes || []).filter((n) => n.status !== 'resolved');
}

export function sortForBrief(notes) {
  return [...activeNotes(notes)].sort((a, b) => {
    const p = (PRIORITY[a.kind] ?? 9) - (PRIORITY[b.kind] ?? 9);
    if (p !== 0) return p;
    return b.createdAt - a.createdAt;
  });
}

export function countByKind(notes) {
  const counts = {};
  for (const k of KINDS) counts[k] = 0;
  for (const n of activeNotes(notes)) {
    counts[n.kind] = (counts[n.kind] || 0) + 1;
  }
  return counts;
}

export function buildBriefText(issueKey, notes, issue) {
  const active = sortForBrief(notes);
  const resolved = (notes || []).filter((n) => n.status === 'resolved').length;
  const counts = countByKind(notes);
  const lines = [];

  const title = issue && issue.summary ? `${issueKey} - ${issue.summary}` : issueKey;
  lines.push(title);

  if (active.length === 0) {
    lines.push('No baton context has been recorded for this issue yet.');
    if (resolved) lines.push(`${resolved} earlier note(s) were resolved.`);
    return { headline: 'No context recorded', text: lines.join('\n'), counts, resolved };
  }

  const parts = [];
  if (counts.risk) parts.push(`${counts.risk} risk${counts.risk === 1 ? '' : 's'}`);
  if (counts.gotcha) parts.push(`${counts.gotcha} gotcha${counts.gotcha === 1 ? '' : 's'}`);
  if (counts.constraint) parts.push(`${counts.constraint} constraint${counts.constraint === 1 ? '' : 's'}`);
  if (counts.decision) parts.push(`${counts.decision} decision${counts.decision === 1 ? '' : 's'}`);
  if (counts.owner) parts.push(`${counts.owner} owner${counts.owner === 1 ? '' : 's'}`);
  const headline = `Read this first: ${parts.join(', ')}`;

  lines.push(headline);
  lines.push('');
  for (const n of active) {
    const who = n.author && n.author.displayName ? ` - ${n.author.displayName}` : '';
    lines.push(`[${KIND_LABEL[n.kind] || n.kind}] ${n.text}${who} (note ${n.id})`);
  }
  if (resolved) {
    lines.push('');
    lines.push(`${resolved} resolved note(s) hidden.`);
  }
  return { headline, text: lines.join('\n'), counts, resolved };
}

export function summarizeNote(note) {
  return {
    id: note.id,
    kind: note.kind,
    text: note.text,
    status: note.status,
    createdAt: new Date(note.createdAt).toISOString(),
    author: note.author ? note.author.displayName || '' : '',
  };
}
