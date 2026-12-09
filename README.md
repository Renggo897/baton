# Baton

Baton is a Forge app for Jira that keeps the "read this first" knowledge next to the work.

A handover note, a gotcha, a decision that is easy to lose: Baton stores those notes on the issue
itself, so the next person sees them before they start, not after they break something.

## What it does

- Issue panel (Jira): add a note to any issue, mark it resolved when it is no longer true, and
  filter by kind (handover, risk, decision, context).
- Global page (Jira): one place to see open notes across projects, search them, and jump back to
  the issue they belong to.
- Actions (Forge): get-issue-brief, search-context, log-note, resolve-note, so the same knowledge can
  be read and written by automations.
- Rovo agent (rovo:agent, "Baton Brief") with a rovo:skill describing how to brief a person on an
  issue using the notes.
- MCP server (rovo:mcp): three tools (get_issue_brief, search_notes, log_note) so Rovo and other MCP
  clients can read and write notes.
- Teamwork Graph connector (graph:connector): publishes notes as atlassian:document objects so they
  become searchable context instead of a silo.

## Modules in the manifest

| Module | Purpose |
| --- | --- |
| jira:issuePanel | note list, create, resolve, on the issue |
| jira:globalPage | cross-project view and search |
| rovo:mcp | MCP tools for agents |
| rovo:agent | "Baton Brief" agent |
| rovo:skill | skill that shapes the agent brief |
| graph:connector | Teamwork Graph object sync |

## Data

Notes are stored in Forge app storage, scoped per installation: issue key, project key, kind, text,
author (account id and display name), status and timestamps. Nothing leaves Atlassian.

Privacy policy: https://docs.google.com/document/d/1O10Q4nAIJZwfNWkWS9QHtSMX8Con8hhRWfreQdVzHFY/edit

## Install (Jira Cloud)

Installation link: https://developer.atlassian.com/console/install/7e8fb599-6cf3-4a3a-82f4-1e50690e73bc?product=jira

The link is signed per deployment; it installs the app on a Jira Cloud site where you are an admin.

## Run locally

    npm install -g @forge/cli
    forge login
    forge deploy -e development
    forge install --site <your-site> --product jira -e development
    forge tunnel

## Status

Built for Codegeist 2026. The issue panel, global page, actions and storage paths are tested on a
live Jira Cloud site. The Rovo agent, MCP tools and Teamwork Graph connector are implemented and
deployed; enabling them for a demo needs Rovo provisioned on the site, which is still pending on this
new Atlassian account.
