import type { Env, GitHubIssue } from './types.ts';

const API_BASE = 'https://api.github.com';

function githubHeaders(env: Env, requireAuth = false): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'parmanna-feedback-worker/1.0',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  } else if (requireAuth) {
    throw new Error('Missing GITHUB_TOKEN secret');
  }
  return headers;
}

export async function fetchOpenIssues(env: Env): Promise<GitHubIssue[]> {
  const owner = env.GITHUB_OWNER;
  const repo = env.GITHUB_REPO;
  const all: GitHubIssue[] = [];

  for (let page = 1; page <= 3; page++) {
    const url = `${API_BASE}/repos/${owner}/${repo}/issues?state=open&per_page=100&sort=updated&direction=desc&page=${page}`;
    const res = await fetch(url, {
      headers: {
        ...githubHeaders(env, false),
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`GitHub open issues fetch failed: ${res.status}`);
    }
    const batch = (await res.json()) as GitHubIssue[];
    for (const item of batch) {
      if (!item.pull_request) all.push(item);
    }
    if (batch.length < 100) break;
  }
  return all;
}

export async function fetchAllFeedbackIssues(env: Env): Promise<GitHubIssue[]> {
  const owner = env.GITHUB_OWNER;
  const repo = env.GITHUB_REPO;
  const label = encodeURIComponent('内容反馈');
  const all: GitHubIssue[] = [];

  for (let page = 1; page <= 3; page++) {
    const url = `${API_BASE}/repos/${owner}/${repo}/issues?labels=${label}&state=all&per_page=100&sort=updated&direction=desc&page=${page}`;
    const res = await fetch(url, {
      headers: {
        ...githubHeaders(env, false),
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`GitHub issues fetch failed: ${res.status}`);
    }
    const batch = (await res.json()) as GitHubIssue[];
    for (const item of batch) {
      if (!item.pull_request) all.push(item);
    }
    if (batch.length < 100) break;
  }
  return all;
}

export async function fetchSingleIssue(env: Env, issueNumber: number): Promise<GitHubIssue | null> {
  const url = `${API_BASE}/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/issues/${issueNumber}`;
  const res = await fetch(url, {
    headers: {
      ...githubHeaders(env, false),
      'Cache-Control': 'no-cache',
    },
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub issue fetch failed: ${res.status}`);
  const issue = (await res.json()) as GitHubIssue;
  if (issue.pull_request) return null;
  return issue;
}

export async function createIssue(
  env: Env,
  params: { title: string; body: string; labels: string[] },
): Promise<GitHubIssue> {
  const url = `${API_BASE}/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/issues`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...githubHeaders(env, true),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`GitHub create issue failed (${res.status}): ${msg.slice(0, 200)}`);
  }
  return (await res.json()) as GitHubIssue;
}

export async function appendDuplicateComment(
  env: Env,
  issueNumber: number,
  commentBody: string,
): Promise<void> {
  const base = `${API_BASE}/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/issues/${issueNumber}`;
  const headers = {
    ...githubHeaders(env, true),
    'Content-Type': 'application/json',
  };

  const commentRes = await fetch(`${base}/comments`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ body: commentBody }),
  });
  if (!commentRes.ok) {
    throw new Error(`GitHub add comment failed (${commentRes.status})`);
  }

  // Best-effort label tagging; do not fail the whole request if label permission differs
  await fetch(`${base}/labels`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ labels: ['多人反馈'] }),
  }).catch(() => {});
}
