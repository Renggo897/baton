import { asApp, route } from '@forge/api';

export async function fetchIssue(issueKey) {
  try {
    const res = await asApp().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,status,project`);
    if (!res.ok) return null;
    const data = await res.json();
    const fields = data.fields || {};
    return {
      id: String(data.id),
      key: data.key,
      summary: fields.summary,
      status: fields.status ? fields.status.name : '',
      projectKey: fields.project ? fields.project.key : '',
      projectName: fields.project ? fields.project.name : '',
      self: data.self,
    };
  } catch (e) {
    return null;
  }
}

export function siteUrlFromSelf(self) {
  if (!self) return '';
  const marker = '/rest/api/';
  const i = String(self).indexOf(marker);
  return i > 0 ? String(self).slice(0, i) : '';
}

export function issueUrl(issueKey, siteUrl) {
  if (!siteUrl) return '';
  return `${siteUrl}/browse/${issueKey}`;
}

export async function fetchDisplayName(accountId) {
  if (!accountId) return null;
  try {
    const res = await asApp().requestJira(route`/rest/api/3/user?accountId=${accountId}`);
    if (!res.ok) return null;
    const data = await res.json();
    return { accountId, displayName: data.displayName || data.emailAddress || '' };
  } catch (e) {
    return null;
  }
}
