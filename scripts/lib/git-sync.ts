import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export interface RemoteRepoInfo {
  host: string;
  owner: string;
  repo: string;
  rawUrl: string;
}

export interface GhAccount {
  host: string;
  username: string;
  active: boolean;
  protocol?: string;
}

export type SyncStatusKind =
  | 'up-to-date'
  | 'ahead'
  | 'behind'
  | 'diverged'
  | 'no-upstream';

export interface SyncClassification {
  status: SyncStatusKind;
  canPushSafely: boolean;
  needsPull: boolean;
  summary: string;
}

export interface AccountMatchResult {
  matchedAccount: GhAccount | null;
  reason: 'exact-owner-match' | 'single-account' | 'active-fallback' | 'none';
  needsSwitch: boolean;
}

export function parseRemoteRepo(remoteUrl: string): RemoteRepoInfo | null {
  const trimmed = remoteUrl.trim();
  if (!trimmed) return null;

  // HTTPS: https://github.com/owner/repo.git
  const httpsMatch = trimmed.match(/^https?:\/\/([^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/i);
  if (httpsMatch) {
    return {
      host: httpsMatch[1],
      owner: httpsMatch[2],
      repo: httpsMatch[3],
      rawUrl: trimmed,
    };
  }

  // SSH: git@github.com:owner/repo.git or ssh://git@github.com/owner/repo.git
  const sshColonMatch = trimmed.match(/^[^@]+@([^:]+):([^/]+)\/([^/]+?)(?:\.git)?$/i);
  if (sshColonMatch) {
    return {
      host: sshColonMatch[1],
      owner: sshColonMatch[2],
      repo: sshColonMatch[3],
      rawUrl: trimmed,
    };
  }

  const sshUrlMatch = trimmed.match(/^ssh:\/\/[^@]+@([^/]+)\/([^/]+)\/([^/]+?)(?:\.git)?$/i);
  if (sshUrlMatch) {
    return {
      host: sshUrlMatch[1],
      owner: sshUrlMatch[2],
      repo: sshUrlMatch[3],
      rawUrl: trimmed,
    };
  }

  return null;
}

export function parseGhAuthStatus(output: string): GhAccount[] {
  const lines = output.split(/\r?\n/);
  const accounts: GhAccount[] = [];
  let currentHost = 'github.com';
  let current: GhAccount | null = null;

  for (const line of lines) {
    const hostHeader = line.match(/^([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\s*$/);
    if (hostHeader && !line.startsWith(' ')) {
      currentHost = hostHeader[1];
      continue;
    }

    const accountMatch = line.match(/Logged in to ([^\s]+) account ([^\s(]+)/i);
    if (accountMatch) {
      if (current) accounts.push(current);
      currentHost = accountMatch[1];
      current = {
        host: currentHost,
        username: accountMatch[2],
        active: false,
      };
      continue;
    }

    if (current) {
      const activeMatch = line.match(/Active account:\s*(true|false)/i);
      if (activeMatch) {
        current.active = activeMatch[1].toLowerCase() === 'true';
      }
      const protoMatch = line.match(/Git operations protocol:\s*(\S+)/i);
      if (protoMatch) {
        current.protocol = protoMatch[1];
      }
    }
  }

  if (current) accounts.push(current);
  return accounts;
}

export function matchAccountForRepo(
  accounts: GhAccount[],
  remote: RemoteRepoInfo | null
): AccountMatchResult {
  if (accounts.length === 0) {
    return { matchedAccount: null, reason: 'none', needsSwitch: false };
  }

  if (remote) {
    const exact = accounts.find(
      (acc) => acc.username.toLowerCase() === remote.owner.toLowerCase()
    );
    if (exact) {
      return {
        matchedAccount: exact,
        reason: 'exact-owner-match',
        needsSwitch: !exact.active,
      };
    }
  }

  if (accounts.length === 1) {
    return {
      matchedAccount: accounts[0],
      reason: 'single-account',
      needsSwitch: !accounts[0].active,
    };
  }

  const activeAcc = accounts.find((a) => a.active) ?? accounts[0];
  return {
    matchedAccount: activeAcc,
    reason: 'active-fallback',
    needsSwitch: false,
  };
}

export function classifySyncState(params: {
  hasUpstream: boolean;
  ahead: number;
  behind: number;
}): SyncClassification {
  const { hasUpstream, ahead, behind } = params;
  if (!hasUpstream) {
    return {
      status: 'no-upstream',
      canPushSafely: true,
      needsPull: false,
      summary: 'La rama actual no tiene upstream remoto configurado aún (se publicará con -u).',
    };
  }
  if (ahead === 0 && behind === 0) {
    return {
      status: 'up-to-date',
      canPushSafely: true,
      needsPull: false,
      summary: 'Repositorio local sincronizado con el remoto.',
    };
  }
  if (ahead > 0 && behind === 0) {
    return {
      status: 'ahead',
      canPushSafely: true,
      needsPull: false,
      summary: `Tienes ${ahead} commit(s) local(es) listos para hacer push.`,
    };
  }
  if (ahead === 0 && behind > 0) {
    return {
      status: 'behind',
      canPushSafely: false,
      needsPull: true,
      summary: `El repositorio remoto tiene ${behind} commit(s) nuevos. Ejecuta pull/rebase antes de hacer push.`,
    };
  }
  return {
    status: 'diverged',
    canPushSafely: false,
    needsPull: true,
    summary: `Rama divergida (${ahead} adelante, ${behind} atrás). Sincroniza con rebase antes de hacer push.`,
  };
}

async function runCmd(cmd: string, args: string[], cwd: string): Promise<{ stdout: string; stderr: string; code: number }> {
  try {
    const { stdout, stderr } = await execFileAsync(cmd, args, { cwd, timeout: 15000 });
    return { stdout: stdout.trim(), stderr: stderr.trim(), code: 0 };
  } catch (error: unknown) {
    const err = error as { stdout?: string; stderr?: string; code?: number; message?: string };
    return {
      stdout: (err.stdout ?? '').toString().trim(),
      stderr: (err.stderr ?? err.message ?? '').toString().trim(),
      code: typeof err.code === 'number' ? err.code : 1,
    };
  }
}

export interface GitInspectionReport {
  isGitRepo: boolean;
  branch: string;
  remoteUrl: string;
  remoteRepo: RemoteRepoInfo | null;
  ghAvailable: boolean;
  ghAccounts: GhAccount[];
  accountMatch: AccountMatchResult;
  gitUser: { name: string; email: string };
  dirtyFiles: string[];
  sync: SyncClassification;
  fetchError?: string;
}

export async function inspectGitAndGh(cwd: string, runFetch = true): Promise<GitInspectionReport> {
  const top = await runCmd('git', ['rev-parse', '--is-inside-work-tree'], cwd);
  if (top.code !== 0 || top.stdout !== 'true') {
    return {
      isGitRepo: false,
      branch: '',
      remoteUrl: '',
      remoteRepo: null,
      ghAvailable: false,
      ghAccounts: [],
      accountMatch: { matchedAccount: null, reason: 'none', needsSwitch: false },
      gitUser: { name: '', email: '' },
      dirtyFiles: [],
      sync: {
        status: 'no-upstream',
        canPushSafely: false,
        needsPull: false,
        summary: 'Este directorio no es un repositorio Git inicializado.',
      },
    };
  }

  const [branchRes, remoteRes, nameRes, emailRes, statusRes, ghRes] = await Promise.all([
    runCmd('git', ['branch', '--show-current'], cwd),
    runCmd('git', ['remote', 'get-url', 'origin'], cwd),
    runCmd('git', ['config', 'user.name'], cwd),
    runCmd('git', ['config', 'user.email'], cwd),
    runCmd('git', ['status', '--porcelain'], cwd),
    runCmd('gh', ['auth', 'status'], cwd),
  ]);

  const remoteUrl = remoteRes.code === 0 ? remoteRes.stdout : '';
  const remoteRepo = parseRemoteRepo(remoteUrl);
  const ghAvailable = ghRes.code === 0 || /Logged in to/i.test(`${ghRes.stdout}\n${ghRes.stderr}`);
  const ghAccounts = ghAvailable ? parseGhAuthStatus(`${ghRes.stdout}\n${ghRes.stderr}`) : [];
  const accountMatch = matchAccountForRepo(ghAccounts, remoteRepo);

  let fetchError: string | undefined;
  if (runFetch && remoteUrl) {
    const fetchRes = await runCmd('git', ['fetch', 'origin', '--prune'], cwd);
    if (fetchRes.code !== 0) {
      fetchError = fetchRes.stderr || 'No se pudo conectar con origin para verificar actualizaciones.';
    }
  }

  const upstreamRes = await runCmd('git', ['rev-parse', '--abbrev-ref', '@{u}'], cwd);
  let ahead = 0;
  let behind = 0;
  const hasUpstream = upstreamRes.code === 0;

  if (hasUpstream) {
    const countsRes = await runCmd('git', ['rev-list', '--left-right', '--count', 'HEAD...@{u}'], cwd);
    if (countsRes.code === 0) {
      const [a, b] = countsRes.stdout.split(/\s+/).map((n) => Number.parseInt(n, 10) || 0);
      ahead = a;
      behind = b;
    }
  }

  const dirtyFiles = statusRes.stdout
    ? statusRes.stdout.split(/\r?\n/).filter(Boolean)
    : [];

  return {
    isGitRepo: true,
    branch: branchRes.stdout || 'main',
    remoteUrl,
    remoteRepo,
    ghAvailable,
    ghAccounts,
    accountMatch,
    gitUser: { name: nameRes.stdout, email: emailRes.stdout },
    dirtyFiles,
    sync: classifySyncState({ hasUpstream, ahead, behind }),
    ...(fetchError ? { fetchError } : {}),
  };
}

export async function switchGhAccountAndConfigureGit(
  cwd: string,
  username: string
): Promise<{ ok: boolean; message: string; name?: string; email?: string }> {
  const sw = await runCmd('gh', ['auth', 'switch', '--user', username], cwd);
  if (sw.code !== 0) {
    return {
      ok: false,
      message: sw.stderr || `No se pudo cambiar a la cuenta GitHub CLI "${username}".`,
    };
  }

  await runCmd('gh', ['auth', 'setup-git'], cwd);

  const userJson = await runCmd('gh', ['api', 'user', '--jq', '{name: .name, login: .login, email: .email, id: .id}'], cwd);
  let gitName = username;
  let gitEmail = `${username}@users.noreply.github.com`;

  if (userJson.code === 0 && userJson.stdout) {
    try {
      const parsed = JSON.parse(userJson.stdout) as { name?: string; login?: string; email?: string; id?: number };
      gitName = parsed.name || parsed.login || username;
      gitEmail = parsed.email || (parsed.id ? `${parsed.id}+${username}@users.noreply.github.com` : gitEmail);
    } catch {
      // keep fallback
    }
  }

  await runCmd('git', ['config', '--local', 'user.name', gitName], cwd);
  await runCmd('git', ['config', '--local', 'user.email', gitEmail], cwd);

  return {
    ok: true,
    message: `Cuenta activa "${username}" y autor local configurado (${gitName} <${gitEmail}>).`,
    name: gitName,
    email: gitEmail,
  };
}

export async function pullRebaseOrigin(cwd: string, branch: string): Promise<{ ok: boolean; message: string }> {
  const res = await runCmd('git', ['pull', '--rebase', 'origin', branch || 'main'], cwd);
  if (res.code !== 0) {
    return { ok: false, message: res.stderr || res.stdout || 'Error al ejecutar git pull --rebase.' };
  }
  return { ok: true, message: res.stdout || 'Repositorio actualizado con git pull --rebase.' };
}

export async function commitAndPushBioChanges(params: {
  cwd: string;
  commitMessage: string;
  selectedGhUser?: string;
}): Promise<{ ok: boolean; message: string; details?: string }> {
  const { cwd, commitMessage, selectedGhUser } = params;

  const inspection = await inspectGitAndGh(cwd, true);
  if (!inspection.isGitRepo) {
    return { ok: false, message: 'No hay un repositorio Git inicializado en esta carpeta.' };
  }

  if (inspection.fetchError) {
    return {
      ok: false,
      message: `Validación remota fallida: ${inspection.fetchError}`,
    };
  }

  if (!inspection.sync.canPushSafely) {
    return {
      ok: false,
      message: `Push bloqueado: ${inspection.sync.summary}`,
    };
  }

  const targetUser = selectedGhUser || inspection.accountMatch.matchedAccount?.username;
  if (targetUser && inspection.ghAvailable) {
    const sw = await switchGhAccountAndConfigureGit(cwd, targetUser);
    if (!sw.ok) {
      return { ok: false, message: sw.message };
    }
  }

  const addRes = await runCmd('git', ['add', 'src/data/bio.config.js', 'src/assets'], cwd);
  if (addRes.code !== 0) {
    return { ok: false, message: addRes.stderr || 'Error ejecutando git add.' };
  }

  const diffCached = await runCmd('git', ['diff', '--cached', '--quiet'], cwd);
  if (diffCached.code !== 0) {
    const commitRes = await runCmd('git', ['commit', '-m', commitMessage || 'chore(bio): actualizar enlaces y contenido'], cwd);
    if (commitRes.code !== 0) {
      return { ok: false, message: commitRes.stderr || commitRes.stdout || 'Error en git commit.' };
    }
  }

  const pushArgs =
    inspection.sync.status === 'no-upstream'
      ? ['push', '-u', 'origin', inspection.branch || 'main']
      : ['push', 'origin', inspection.branch || 'main'];

  const pushRes = await runCmd('git', pushArgs, cwd);
  if (pushRes.code !== 0) {
    return { ok: false, message: pushRes.stderr || pushRes.stdout || 'Error en git push.' };
  }

  return {
    ok: true,
    message: `Cambios publicados en origin/${inspection.branch || 'main'} correctamente.`,
    details: pushRes.stdout || pushRes.stderr,
  };
}
