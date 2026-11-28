import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifySyncState,
  matchAccountForRepo,
  parseGhAuthStatus,
  parseRemoteRepo,
} from './git-sync';

test('parseRemoteRepo handles HTTPS and SSH GitHub URLs', () => {
  assert.deepEqual(parseRemoteRepo('https://github.com/personal-dev/link-bio.git'), {
    host: 'github.com',
    owner: 'personal-dev',
    repo: 'link-bio',
    rawUrl: 'https://github.com/personal-dev/link-bio.git',
  });

  assert.deepEqual(parseRemoteRepo('git@github.com:studio-org/bento-site.git'), {
    host: 'github.com',
    owner: 'studio-org',
    repo: 'bento-site',
    rawUrl: 'git@github.com:studio-org/bento-site.git',
  });
});

test('parseGhAuthStatus parses multiple GitHub CLI accounts and active flag', () => {
  const sampleOutput = `github.com
  ✓ Logged in to github.com account personal-dev (keyring)
    - Active account: false
    - Git operations protocol: https
    - Token: gho_****

  ✓ Logged in to github.com account work-studio (keyring)
    - Active account: true
    - Git operations protocol: ssh
    - Token: gho_****`;

  const accounts = parseGhAuthStatus(sampleOutput);
  assert.equal(accounts.length, 2);
  assert.deepEqual(accounts[0], {
    host: 'github.com',
    username: 'personal-dev',
    active: false,
    protocol: 'https',
  });
  assert.deepEqual(accounts[1], {
    host: 'github.com',
    username: 'work-studio',
    active: true,
    protocol: 'ssh',
  });
});

test('matchAccountForRepo selects exact owner account and flags switch when inactive', () => {
  const accounts = [
    { host: 'github.com', username: 'personal-dev', active: false },
    { host: 'github.com', username: 'work-studio', active: true },
  ];
  const remote = parseRemoteRepo('git@github.com:personal-dev/bento.git');
  const match = matchAccountForRepo(accounts, remote);

  assert.equal(match.reason, 'exact-owner-match');
  assert.equal(match.matchedAccount?.username, 'personal-dev');
  assert.equal(match.needsSwitch, true);
});

test('classifySyncState blocks push when remote is ahead (behind > 0) or diverged', () => {
  const upToDate = classifySyncState({ hasUpstream: true, ahead: 0, behind: 0 });
  assert.equal(upToDate.canPushSafely, true);
  assert.equal(upToDate.needsPull, false);

  const behind = classifySyncState({ hasUpstream: true, ahead: 0, behind: 2 });
  assert.equal(behind.status, 'behind');
  assert.equal(behind.canPushSafely, false);
  assert.equal(behind.needsPull, true);

  const diverged = classifySyncState({ hasUpstream: true, ahead: 1, behind: 3 });
  assert.equal(diverged.status, 'diverged');
  assert.equal(diverged.canPushSafely, false);
  assert.equal(diverged.needsPull, true);
});
