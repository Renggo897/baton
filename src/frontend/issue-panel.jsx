import React, { useCallback, useEffect, useState } from 'react';
import ForgeReconciler, {
  Text,
  Heading,
  Stack,
  Inline,
  Box,
  Button,
  TextArea,
  Lozenge,
  SectionMessage,
  Spinner,
  Strong,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const KINDS = [
  { id: 'decision', label: 'Decision' },
  { id: 'constraint', label: 'Constraint' },
  { id: 'risk', label: 'Risk' },
  { id: 'gotcha', label: 'Gotcha' },
  { id: 'owner', label: 'Owner' },
];

const APPEARANCE = {
  decision: 'success',
  constraint: 'inprogress',
  risk: 'removed',
  gotcha: 'warning',
  owner: 'new',
};

const noteBox = xcss({
  padding: 'space.100',
  borderStyle: 'solid',
  borderWidth: 'border.width',
  borderColor: 'color.border',
  borderRadius: 'radius.100',
});

function labelFor(kind) {
  const found = KINDS.find((k) => k.id === kind);
  return found ? found.label : kind;
}

function relative(iso) {
  const then = new Date(iso).getTime();
  if (!then) return '';
  const mins = Math.round((Date.now() - then) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

const App = () => {
  const [data, setData] = useState(null);
  const [kind, setKind] = useState('decision');
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await invoke('getBrief');
      setData(res);
      if (res && res.ok === false) setError(res.error || 'Could not load context.');
    } catch (e) {
      setError('Could not load context.');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async () => {
    if (!draft.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await invoke('addNote', { kind, text: draft });
      if (res && res.ok === false) {
        setError(res.error || 'Could not save the note.');
      } else {
        setDraft('');
        setFormOpen(false);
        await load();
      }
    } catch (e) {
      setError('Could not save the note.');
    }
    setBusy(false);
  };

  const resolve = async (noteId) => {
    setBusy(true);
    try {
      await invoke('resolveNote', { noteId });
      await load();
    } catch (e) {
      setError('Could not resolve the note.');
    }
    setBusy(false);
  };

  if (!data) {
    return (
      <Box padding="space.200">
        <Spinner size="medium" />
      </Box>
    );
  }

  const notes = data.notes || [];
  const active = notes.filter((n) => n.status !== 'resolved');
  const resolved = notes.filter((n) => n.status === 'resolved');

  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Heading size="small">Baton</Heading>
        {active.length > 0 ? <Lozenge appearance="new">{`${active.length} active`}</Lozenge> : null}
      </Inline>

      {data.summary ? <Text>{data.summary}</Text> : null}

      {error ? (
        <SectionMessage appearance="warning" title="Baton">
          <Text>{error}</Text>
        </SectionMessage>
      ) : null}

      {active.length === 0 ? (
        <SectionMessage appearance="information" title="No context recorded yet">
          <Text>
            The next person on this issue starts from zero. Record the decision, constraint or risk that
            explains the work, so it travels with the issue.
          </Text>
        </SectionMessage>
      ) : (
        <SectionMessage appearance="information" title={data.headline}>
          <Text>Baton hands the next person the context behind this issue, in priority order.</Text>
        </SectionMessage>
      )}

      <Stack space="space.100">
        {active.map((note) => (
          <Box key={note.id} xcss={noteBox}>
            <Stack space="space.050">
              <Inline space="space.100" alignBlock="center" spread="space-between">
                <Inline space="space.100" alignBlock="center">
                  <Lozenge appearance={APPEARANCE[note.kind] || 'default'}>{labelFor(note.kind)}</Lozenge>
                  <Text size="small" color="color.text.subtlest">
                    {note.author ? `${note.author} · ` : ''}
                    {relative(note.createdAt)}
                  </Text>
                </Inline>
                <Button appearance="subtle" spacing="compact" onClick={() => resolve(note.id)} isDisabled={busy}>
                  Resolve
                </Button>
              </Inline>
              <Text>{note.text}</Text>
            </Stack>
          </Box>
        ))}
      </Stack>

      {resolved.length > 0 ? (
        <Text size="small" color="color.text.subtlest">
          {`${resolved.length} resolved note${resolved.length === 1 ? '' : 's'} hidden`}
        </Text>
      ) : null}

      {formOpen ? (
        <Stack space="space.100">
          <Inline space="space.050" shouldWrap>
            {KINDS.map((k) => (
              <Button
                key={k.id}
                appearance={kind === k.id ? 'primary' : 'subtle'}
                spacing="compact"
                onClick={() => setKind(k.id)}
              >
                {k.label}
              </Button>
            ))}
          </Inline>
          <TextArea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="What should the next person know?"
            isRequired
          />
          <Inline space="space.100">
            <Button appearance="primary" onClick={submit} isDisabled={busy || !draft.trim()}>
              {busy ? 'Saving...' : 'Add to the baton'}
            </Button>
            <Button appearance="subtle" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
          </Inline>
        </Stack>
      ) : (
        <Button appearance="primary" onClick={() => setFormOpen(true)}>
          Add context
        </Button>
      )}

      <Text size="small" color="color.text.subtlest">
        <Strong>Baton</Strong> also syncs these notes to Teamwork Graph and exposes them as MCP tools, so Rovo
        and other AI clients answer with the same context.
      </Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
