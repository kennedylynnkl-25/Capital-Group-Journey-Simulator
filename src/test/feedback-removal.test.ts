import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Workshop record removal', () => {
  const migration = readFileSync('drizzle/migrations/0000_workshop_schema.sql', 'utf8');

  it('stores which browser submitted a session response so removal can be scoped', () => {
    expect(migration).toContain('owner_token text');
    expect(migration).toContain("CASE WHEN _action='feedback' THEN owner ELSE NULL END");
  });

  it('deletes a session record only for the host capability or the submitting browser', () => {
    expect(migration).toContain('DELETE FROM public.map_session_entries WHERE id=target::uuid AND session_id=s.id AND (authorized OR owner_token=owner)');
    expect(migration).toContain("IF owner IS NULL THEN RAISE EXCEPTION 'Host permission required'");
  });

  it('keeps the cross-journey exercise valid inside the rewritten session function', () => {
    expect(migration).toContain("'institutional-strategy','coordination'");
    expect(migration).toContain("(_data->>'scenario' = 'coordination' AND (_data->>'step')::integer <> 0)");
  });

  it('marks only the calling browser\'s own self-guided response as removable', () => {
    expect(migration).toContain("'mine',_pid IS NOT NULL AND x.participant_id=_pid");
  });

  it('deletes a self-guided response for the calling browser only', () => {
    expect(migration).toContain('DELETE FROM public.workshop_feedback WHERE scenario_id=_scenario AND stage=_stage AND participant_id=_pid');
  });
});
