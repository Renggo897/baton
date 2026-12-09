---
name: baton-context
description: Read and record the decisions, constraints, risks, gotchas and owners attached to a Jira issue, so context survives a handoff. Use before starting, reviewing or reassigning work, when asked why something is the way it is, or when someone shares a decision, constraint, risk or owner that should be recorded.
---

# Baton context

Baton keeps the reasons behind Jira work next to the work. Every note is one of five
kinds: decision, constraint, risk, gotcha, owner.

## Read the context before acting

Call `get-issue-brief` with the issue key (for example PROJ-123) before you start,
review, estimate or reassign an issue. The brief returns:

- `headline` - what the note mix looks like, for example "Read this first: 1 risk, 2 constraints".
- `text` - the notes in priority order: risks and gotchas first, then constraints, decisions, owners.
- `notes` - structured notes with ids, kinds and authors.

Lead your answer with risks and gotchas. If `notes` is empty, say that no context has been
recorded yet instead of inferring one.

## Find context across issues

Call `search-context` with a phrase, and optionally a project key, when someone asks why
something is the way it is, or whether a decision has already been made. Quote the note you
rely on and name its issue key.

## Record context while it is fresh

Call `log-note` when someone states a decision, constraint, risk, gotcha or owner that the
next person will need. One or two sentences, written so a new teammate can act on it. Do not
log opinions, status updates, or anything the issue description already says.

Do not invent note ids. `get-issue-brief` returns the ids you can pass to `resolve-note`
when a decision no longer applies.
