import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('./lifeos-api.js', import.meta.url), 'utf8');

test('API targets the live database table and column names', () => {
  for (const token of [
    "from('profiles')",
    "from('opportunities')",
    "from('saved_opportunities')",
    "from('applications')",
    "from('user_skills')",
    "from('education')",
    "from('experience')",
    'organisation_name',
    'opp_type',
    'work_mode',
    'opportunity_skills',
  ]) {
    assert.ok(source.includes(token), `Expected API source to include ${token}`);
  }
});

test('API does not request a service role key or create database schema', async () => {
  const client = await readFile(new URL('../lib/supabase.js', import.meta.url), 'utf8');
  assert.ok(client.includes('VITE_SUPABASE_ANON_KEY'));
  assert.ok(!/\.rpc\(|create table|drop table/i.test(source));
});

test('application notes are checked against the live 2,000-character limit', () => {
  assert.ok(source.includes('notes.length > 2000'));
});
