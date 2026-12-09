import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  Inline,
  Box,
  Button,
  Textfield,
  Lozenge,
  SectionMessage,
  Spinner,
  Strong,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const KINDS = [
  { id: '', label: 'All' },
  { id: 'decision', label: 'Decisions' },
  { id: 'constraint', label: 'Constraints' },
  { id: 'risk', label: 'Risks' },
  { id: 'gotcha', label: 'Gotchas' },
  { id: 'owner', label: 'Owners' },
];

const APPEARANCE = {
  decision: 'success',
  constraint: 'inprogress',
  risk: 'removed',
  gotcha: 'warning',
  owner: 'new',
};

const card = xcss({
  padding: 'space.150',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderColor: 'color.border',
  borderRadius: 'radius.100',
});

const App = () => {
  const [data, setData] = useState(null);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (nextQuery, nextKind) => {
    setBusy(true);
    try {
      const res = await invoke('getLedger', {
        query: nextQuery === undefined ? query : nextQuery,
        kind: nextKind === undefined ? kind : nextKind,
      });
      setData(res);
    } catch (e) {
      setData({ ok: false, issues: [], totalNotes: 0, issueCount: 0 });
    }
    setBusy(false);
  }, [query, kind]);

  useEffect(() => {
    load('', '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) {
    return (
      <Box padding="space.400">
        <Spinner size="large" />
      </Box>
    );
  }

  const issues = data.issues || [];

  return (
    <Box padding="space.400">
      <Stack space="space.200">
        <Stack space="space.050">
          <Heading size="large">Baton context ledger</Heading>
          <Text>
            Every decision, constraint, risk and gotcha the team has pinned to an issue. This is the context
            that used to live in someone's head.
          </Text>
        </Stack>

        <Inline space="space.200" alignBlock="center">
          <Lozenge appearance="new">{`${data.totalNotes} active notes`}</Lozenge>
          <Lozenge appearance="moved">{`${data.issueCount} issues`}</Lozenge>
          <Lozenge appearance={data.graphConnected ? 'success' : 'default'}>
            {data.graphConnected ? 'Teamwork Graph connected' : 'Teamwork Graph not connected'}
          </Lozenge>
        </Inline>

        <Inline space="space.100" alignBlock="end">
          <Box xcss={xcss({ minWidth: '320px' })}>
            <Textfield
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search decisions, risks, issue keys"
            />
          </Box>
          <Button
            appearance="primary"
            onClick={() => load(query, kind)}
            isDisabled={busy}
          >
            {busy ? 'Searching...' : 'Search'}
          </Button>
          {query ? (
            <Button
              appearance="subtle"
              onClick={() => {
                setQuery('');
                load('', kind);
              }}
            >
              Clear
            </Button>
          ) : null}
        </Inline>

        <Inline space="space.050" shouldWrap>
          {KINDS.map((k) => (
            <Button
              key={k.id || 'all'}
              appearance={kind === k.id ? 'primary' : 'subtle'}
              spacing="compact"
              onClick={() => {
                setKind(k.id);
                load(query, k.id);
              }}
            >
              {k.label}
            </Button>
          ))}
        </Inline>

        {issues.length === 0 ? (
          <SectionMessage appearance="information" title="Nothing recorded yet">
            <Text>
              Open an issue and use the Baton panel to record the first decision, constraint or risk. Notes
              appear here, in Rovo, and in Teamwork Graph.
            </Text>
          </SectionMessage>
        ) : (
          <Stack space="space.150">
            {issues.map((issue) => (
              <Box key={issue.issueKey} xcss={card}>
                <Stack space="space.100">
                  <Inline space="space.100" alignBlock="center" spread="space-between">
                    <Inline space="space.100" alignBlock="center">
                      <Strong>{issue.issueKey}</Strong>
                      <Text size="small" color="color.text.subtlest">
                        {issue.projectKey || ''}
                      </Text>
                    </Inline>
                    <Text size="small" color="color.text.subtlest">
                      {`${issue.notes.length} shown`}
                    </Text>
                  </Inline>
                  <Stack space="space.075">
                    {issue.notes.map((note) => (
                      <Inline key={note.id} space="space.100" alignBlock="start">
                        <Lozenge appearance={APPEARANCE[note.kind] || 'default'}>{note.kind}</Lozenge>
                        <Text>{note.text}</Text>
                      </Inline>
                    ))}
                  </Stack>
                </Stack>
              </Box>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
