# Baton

Baton is a Forge app for Jira that keeps the "read this first" knowledge next to the work.

A handover note, a gotcha, a decision that is easy to lose: Baton stores those notes on the issue
itself, so the next person sees them before they start, not after they break something.

Built for Codegeist 2026. Demo video: https://youtu.be/NnAenCa514Y

## What works today

- **Issue panel (Jira).** Add a note to any issue and pick what it is: decision, constraint, risk,
  gotcha or owner. Mark it resolved when it stops being true, so the list stays honest. Open it from
  the Apps (sparkle) icon in the issue view.
- **Context ledger (global page).** One page that shows open notes across projects, searchable and
  filterable by kind, with a jump back to the issue each note belongs to.
- **Forge actions.** `get-issue-brief`, `search-context`, `log-note` and `resolve-note` let
  automation read and write the same notes.
- **Storage.** Notes live in Forge app storage, scoped per installation.

These are tested end to end on a live Jira Cloud site.

## Declared, not verified

The manifest also declares three modules for the agent side. They deploy, but Rovo is not
provisioned on the site we built on (the connector catalogue reports "Rovo is disabled on this
site" even with the entitlement present), so we could not run them. Treat them as unverified, not
as working:

| Module | What it would do |
| --- | --- |
| `rovo:mcp` | three MCP tools: `get_issue_brief`, `search_notes`, `log_note` |
| `rovo:agent` + `rovo:skill` | a "Baton Brief" agent that briefs the next person on an issue |
| `graph:connector` | publish notes as `atlassian:document` objects for Teamwork Graph |

The functions behind the MCP tools are the same ones the Forge actions call, and those do run.

## Install

Baton is shared through the Forge developer console, not listed on the Marketplace. Installing
needs a Jira Cloud site where you are an admin.

Use the installation link in the Codegeist submission (or the one in the video description). The
link is tied to the app's sharing settings: generating a new link in the developer console would
invalidate it.

## Test it in a minute

1. Install from the link and accept the app's permissions (storage, read Jira work, read Jira users,
   object storage for the Teamwork Graph module).
2. Open any issue and click the Apps (sparkle) icon, then **Baton**.
3. The panel shows "No context recorded yet". Click **Add context**, pick a kind, write a sentence
   and click **Add to the baton**.
4. Click **Resolve** on the note to see it leave the active list.
5. Open **Apps > Baton context ledger** in the left sidebar: the note is listed, searchable, and
   links back to the issue.

## Layout

| Path | What it is |
| --- | --- |
| `manifest.yml` | modules, scopes, actions, functions |
| `src/frontend` | UI Kit panel and global page |
| `src/lib` | storage, formatting, Jira helpers, graph push |
| `src/*resolver.js` | resolvers behind the UI |
| `src/actions.js` | Forge action handlers |

## Privacy

Baton stores only what a user types into a note, in Forge app storage for that installation.
No third-party service is called. Privacy policy:
https://docs.google.com/document/d/1O10Q4nAIJZwfNWkWS9QHtSMX8Con8hhRWfreQdVzHFY/edit
