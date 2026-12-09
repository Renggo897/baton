# Codegeist 2026 / Baton - state (updated 10 Dec 2026 06:34 WIB)

## Done
- Atlassian account r95542039@gmail.com (Google login). Org "Renggo", site renggo-codegeist.atlassian.net (Jira Standard trial, no payment method).
- Forge CLI 16.1.0 at ~/work/node_modules/.bin/forge. Developer Space "Renggo" e69af1f1-d3e8-4d87-8959-4cd7a3177cbb.
- App "Baton": ~/work/baton. app id ari:cloud:ecosystem::app/7e8fb599-6cf3-4a3a-82f4-1e50690e73bc
  install env id c03d27ea-c1ab-4c61-9a6f-a2b2832a4017
- Modules: jira:issuePanel (baton-issue-panel), jira:globalPage (baton-context-ledger), 4 actions, rovo:mcp, rovo:agent, rovo:skill, graph:connector, app.rovo.
- Distribution DONE: Sharing with anyone, Jira product ticked, vendor "Renggo", support r95542039@gmail.com, privacy+ToS = Google Doc.
  Install link (judges): https://developer.atlassian.com/console/install/7e8fb599-6cf3-4a3a-82f4-1e50690e73bc?product=jira
  NOTE: re-saving the details form unticks the Jira product checkbox; always re-tick Jira and save before checking the link.
- Privacy policy doc: https://docs.google.com/document/d/1O10Q4nAIJZwfNWkWS9QHtSMX8Con8hhRWfreQdVzHFY/edit
- GitHub repo PUBLIC with all source: https://github.com/Renggo897/baton
  Pushed via GitHub REST API with a classic PAT (repo scope, 30 days, note "baton-codegeist"), because the workspace
  git remote is managed and cannot be changed. Token file: /tmp/gh_token on the workspace box (delete when done).
  Push pattern: base64 the file, PUT /repos/Renggo897/baton/contents/<path> (package-lock needs --data-binary @json).
- Project CHK "Checkout Platform" + CHK-1..CHK-5. Issue panel verified (note create/list/resolve). Global page verified:
  nav Apps > "Baton context ledger", shows notes + search + kind filters + "Teamwork Graph not connected" chip.
- Screenshots for the demo video: /downloads/cloud-browser-20261209-233321.png (issue panel on CHK-1),
  /downloads/cloud-browser-20261209-233348.png (global page).
- Devpost account created (Google sign-in as r95542039@gmail.com, profile https://devpost.com/r95542039).
  Registration form for Codegeist 2026 is open and BLOCKED on the name decision (see below).

## Blocked
- Name on the Devpost registration form: parent says do NOT use "Arip Udin" (that is his brother's name; memory says he gave
  it as his "correct full name" for Dorahacks, but parent is asking Bos which name to use because of prize payout/identity).
  Do not submit until the name is confirmed.
- Rovo disabled on the site: admin > Connectors > Add connector > "Baton by Renggo" > site shows "Not available - Rovo is
  disabled on this site". Checked: AI and Rovo > Access (no apps blocked), Rovo settings > beta features ON,
  Billing shows Rovo Free entitlement. Another Codegeist participant reports the identical symptom on both a trial site and
  a fresh developer bundle site (community.developer.atlassian.com/t/.../103575) with no answer. Treated as an Atlassian-side
  provisioning issue for new accounts. Retry later; do not pay for anything.

## Next
1. Video < 5 min: record the flows, upload to a NEW YouTube channel (Boss approved; not his personal channel), public.
2. Devpost: finish registration (name TBD), fill the submission (name, tagline, description, video link, install link, repo,
   built-with, category + bonus criteria), submit before 23 Dec 03:00 WIB, capture the confirmation.
3. Optional bonus: Marketplace listing (needs vendor account with tax/payout data - Boss-only identity, ask first).
4. Retest: rovo:mcp tools + agent (needs Rovo), then a final pass over panel/global page/actions.
