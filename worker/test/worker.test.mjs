import assert from 'node:assert/strict';
import test from 'node:test';
import { extractJsonObject, normalizeTriageOutput } from '../src/ai.ts';
import { buildDigestEmail, runDailyIssueDigest } from '../src/digest.ts';
import worker, { filterFeedbackItems } from '../src/index.ts';
import { buildDuplicateComment, buildIssueBody, decodeMeta, encodeMeta, parseIssueToItem } from '../src/metadata.ts';
import { verifyTurnstile } from '../src/turnstile.ts';

const baseEnv = {
  GITHUB_OWNER: 'Ciryanna',
  GITHUB_REPO: 'Parmanna',
  SITE_URL: 'https://ciryanna.github.io/Parmanna/',
  ALLOWED_ORIGINS: 'https://ciryanna.github.io,http://localhost:4321',
  AI_MODEL: '@cf/qwen/qwen3.8-27b',
  CACHE_TTL_SECONDS: '180',
  GITHUB_TOKEN: 'test-token',
};

test('metadata encode/decode roundtrip preserves block coordinates and escapes dashes', () => {
  const meta = {
    v: 1,
    kind: 'fix',
    vol: 'b1',
    volName: '必修一',
    lesson: 'b1-2-4',
    lessonNum: '2.4',
    lessonTitle: '自由落体运动',
    lessonUrl: 'b1/2-4/',
    col: 'liucheng',
    colName: '教学流程',
    block: 'b1-2-4-liucheng-1-2',
    blockTitle: '探究任务 1',
    file: 'content/01-必修一/ch2-匀变速直线运动的研究/2.4-自由落体运动/06-教学流程.md',
    excerpt: '测试 -- 原文内容',
  };
  const encoded = encodeMeta(meta);
  assert.ok(!encoded.slice(4, -3).includes('--'));
  const decoded = decodeMeta(`${encoded}\n\n正文`);
  assert.deepEqual(decoded, meta);
});

test('buildIssueBody & buildDuplicateComment format anonymous and attributed submissions cleanly', () => {
  const bodyAnon = buildIssueBody(
    {
      kind: 'fix',
      vol: 'b1',
      volName: '必修一',
      lesson: 'b1-2-4',
      lessonNum: '2.4',
      lessonTitle: '自由落体运动',
      lessonUrl: 'b1/2-4/',
      col: 'liucheng',
      colName: '教学流程',
      block: 'b1-2-4-liucheng-1-2',
      blockTitle: '探究任务 1',
      file: 'content/01-必修一/ch2-匀变速直线运动的研究/2.4-自由落体运动/06-教学流程.md',
      excerpt: '原始公式推导',
      content: '这里的符号写反了',
    },
    'https://ciryanna.github.io/Parmanna/',
    'https://github.com/Ciryanna/Parmanna',
  );
  assert.match(bodyAnon, /parmanna-feedback:/);
  assert.match(bodyAnon, /在 GitHub 上编辑此文件/);
  assert.match(bodyAnon, /来源：站内批注（匿名）/);

  const commentWithAuthor = buildDuplicateComment({
    kind: 'fix',
    content: '我也看到第二行符号错了',
    author: '南京某中学李老师',
  });
  assert.match(commentWithAuthor, /南京某中学李老师/);
});

test('parseIssueToItem parses manual GitHub Issue Form issues', () => {
  const ghIssue = {
    number: 12,
    state: 'open',
    title: '[纠错] 2.4 自由落体运动公式错误',
    body: [
      '### 哪一册\n\n必修一',
      '### 哪一节\n\n2.4 自由落体运动',
      '### 哪个栏目\n\n教学流程',
      '### 具体块或小标题（选填）\n\n_No response_',
      '### 错在哪里\n\n第二段公式把 g 写成了 9.81',
      '### 称呼或学校（选填）\n\n_No response_',
    ].join('\n\n'),
    html_url: 'https://github.com/Ciryanna/Parmanna/issues/12',
    comments: 1,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T01:00:00Z',
    closed_at: null,
    labels: [{ name: '内容反馈' }, { name: '反馈:纠错' }, { name: '多人反馈' }],
  };
  const item = parseIssueToItem(ghIssue, 'https://ciryanna.github.io/Parmanna/');
  assert.equal(item.kind, 'fix');
  assert.equal(item.vol, 'b1');
  assert.equal(item.lesson, 'b1-2-4');
  assert.equal(item.col, 'liucheng');
  assert.equal(item.blockTitle, '');
  assert.equal(item.isMultiReport, true);
  assert.equal(item.source, 'github');
  assert.equal(item.pageUrl, 'https://ciryanna.github.io/Parmanna/b1/2-4/#liucheng');
});

test('AI JSON extractor handles think blocks, fenced markdown, and invalid duplicate targets', () => {
  const parsed = extractJsonObject('<think>分析中</think>\n```json\n{"decision":"create","clean_title":"公式符号有误"}\n```');
  assert.deepEqual(parsed, { decision: 'create', clean_title: '公式符号有误' });

  const openCandidates = [{ number: 5, state: 'open' }];
  // Closed/unknown duplicate_of #99 must fall back to create rather than merging into non-open issue
  const normalized = normalizeTriageOutput(
    { decision: 'duplicate', duplicate_of: 99 },
    '测试反馈内容描述',
    openCandidates,
  );
  assert.equal(normalized.decision, 'create');
});

test('Worker POST /api/feedback rejects spam, merges into open duplicate, and ignores closed issues', async () => {
  const origFetch = globalThis.fetch;
  const createdPayloads = [];
  const commentedCalls = [];

  const mockIssues = [
    {
      number: 18,
      state: 'open',
      title: '[纠错][b1-2-4] 加速度符号写反',
      body: `${encodeMeta({ v: 1, kind: 'fix', vol: 'b1', volName: '必修一', lesson: 'b1-2-4', lessonNum: '2.4', lessonTitle: '自由落体运动', lessonUrl: 'b1/2-4/', col: 'liucheng', colName: '教学流程', block: 'b1-2-4-liucheng-1-2' })}\n\n### 纠错说明\n加速度方向符号相反`,
      html_url: 'https://github.com/Ciryanna/Parmanna/issues/18',
      comments: 0,
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
      closed_at: null,
      labels: [{ name: '内容反馈' }, { name: '反馈:纠错' }],
    },
    {
      number: 7,
      state: 'closed',
      title: '[纠错][b1-2-4] 以前修过的单位问题',
      body: `${encodeMeta({ v: 1, kind: 'fix', vol: 'b1', volName: '必修一', lesson: 'b1-2-4', lessonNum: '2.4', lessonTitle: '自由落体运动', lessonUrl: 'b1/2-4/' })}\n\n### 纠错说明\n单位少了括号`,
      html_url: 'https://github.com/Ciryanna/Parmanna/issues/7',
      comments: 0,
      created_at: '2026-11-20T00:00:00Z',
      updated_at: '2026-11-21T00:00:00Z',
      closed_at: '2026-11-21T00:00:00Z',
      labels: [{ name: '内容反馈' }, { name: '反馈:纠错' }],
    },
    {
      number: 999,
      state: 'open',
      title: 'PR should be filtered out',
      body: '',
      html_url: 'https://github.com/Ciryanna/Parmanna/pull/999',
      comments: 0,
      created_at: '2026-12-01T00:00:00Z',
      updated_at: '2026-12-01T00:00:00Z',
      closed_at: null,
      labels: [{ name: '内容反馈' }],
      pull_request: {},
    },
  ];

  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (u.includes('/issues?') && (!init.method || init.method === 'GET')) {
      return new Response(JSON.stringify(mockIssues), { status: 200 });
    }
    if (u.endsWith('/issues') && init.method === 'POST') {
      const body = JSON.parse(init.body);
      createdPayloads.push(body);
      return new Response(
        JSON.stringify({ number: 42, title: body.title, html_url: 'https://github.com/Ciryanna/Parmanna/issues/42' }),
        { status: 201 },
      );
    }
    if (u.includes('/issues/18/comments') && init.method === 'POST') {
      commentedCalls.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ id: 1 }), { status: 201 });
    }
    if (u.includes('/issues/18/labels') && init.method === 'POST') {
      return new Response(JSON.stringify([]), { status: 200 });
    }
    throw new Error(`Unexpected fetch: ${init.method || 'GET'} ${u}`);
  };

  try {
    // 1. Spam rejected by AI
    const spamEnv = {
      ...baseEnv,
      AI: {
        async run() {
          return { response: JSON.stringify({ decision: 'reject', reject_reason: '广告推广信息' }) };
        },
      },
    };
    const resSpam = await worker.fetch(
      new Request('https://api.example.com/api/feedback', {
        method: 'POST',
        headers: { Origin: 'https://ciryanna.github.io', 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'add', content: '加微信买教辅资料打折' }),
      }),
      spamEnv,
    );
    assert.equal(resSpam.status, 422);

    // 2. Duplicate of open #18 -> merged into #18
    const dupEnv = {
      ...baseEnv,
      AI: {
        async run(_m, input) {
          // Verify closed #7 was NOT passed to AI as open candidate
          const userObj = JSON.parse(input.messages[1].content);
          assert.deepEqual(userObj.open_issues.map((i) => i.number), [18]);
          return { response: JSON.stringify({ decision: 'duplicate', duplicate_of: 18 }) };
        },
      },
    };
    const resDup = await worker.fetch(
      new Request('https://api.example.com/api/feedback', {
        method: 'POST',
        headers: { Origin: 'https://ciryanna.github.io', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'fix',
          vol: 'b1',
          volName: '必修一',
          lesson: 'b1-2-4',
          lessonNum: '2.4',
          lessonTitle: '自由落体运动',
          content: '这里的加速度方向符号确实写反了',
        }),
      }),
      dupEnv,
    );
    assert.equal(resDup.status, 200);
    const dupJson = await resDup.json();
    assert.equal(dupJson.status, 'merged');
    assert.equal(commentedCalls.length, 1);

    // 3. Issue previously closed (#7) recurs -> creates new #42 (AI cannot merge into closed)
    const recurEnv = {
      ...baseEnv,
      AI: {
        async run() {
          return { response: JSON.stringify({ decision: 'duplicate', duplicate_of: 7 }) };
        },
      },
    };
    const resNew = await worker.fetch(
      new Request('https://api.example.com/api/feedback', {
        method: 'POST',
        headers: { Origin: 'https://ciryanna.github.io', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'fix',
          vol: 'b1',
          volName: '必修一',
          lesson: 'b1-2-4',
          lessonNum: '2.4',
          lessonTitle: '自由落体运动',
          content: '这里单位括号还是漏掉了',
        }),
      }),
      recurEnv,
    );
    assert.equal(resNew.status, 201);
    const newJson = await resNew.json();
    assert.equal(newJson.status, 'created');
    assert.equal(newJson.issue.number, 42);
    assert.equal(createdPayloads.length, 1);

    // 4. GET /api/feedback filters out PR #999 and returns counts
    const resGet = await worker.fetch(
      new Request('https://api.example.com/api/feedback?state=open&vol=b1', {
        headers: { Origin: 'https://ciryanna.github.io' },
      }),
      baseEnv,
    );
    assert.equal(resGet.status, 200);
    const getJson = await resGet.json();
    assert.equal(getJson.counts.open, 1);
    assert.equal(getJson.counts.closed, 1);
    assert.equal(getJson.items.length, 1);
    assert.equal(getJson.items[0].number, 18);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('filterFeedbackItems filters by state, vol, lesson, kind, and keyword', () => {
  const items = [
    { number: 1, state: 'open', kind: 'fix', vol: 'b1', volName: '必修一', lesson: 'b1-2-4', lessonNum: '2.4', lessonTitle: '自由落体运动', col: 'liucheng', colName: '教学流程', blockTitle: '探究任务 1', title: '符号有误', summary: '公式方向错了' },
    { number: 2, state: 'closed', kind: 'add', vol: 'b2', volName: '必修二', lesson: 'b2-5-1', lessonNum: '5.1', lessonTitle: '曲线运动', col: 'sucai', colName: '实验与科普素材', blockTitle: '', title: '补充平抛演示视频', summary: 'B站直达链接' },
  ];
  const res = filterFeedbackItems(items, new URL('https://x.test/api/feedback?state=open&kind=fix&q=符号'));
  assert.equal(res.length, 1);
  assert.equal(res[0].number, 1);
});

test('verifyTurnstile validates token, action, and hostname when secret is set', async () => {
  const origFetch = globalThis.fetch;
  const opts = { expectedHostnames: new Set(['ciryanna.github.io', 'localhost']), expectedAction: 'feedback' };

  const emptyRes = await verifyTurnstile('secret-key', '', null, opts);
  assert.equal(emptyRes.ok, false);

  try {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'evil.example', action: 'feedback' }), { status: 200 });
    const badHost = await verifyTurnstile('secret-key', 'tok-1', '1.2.3.4', opts);
    assert.equal(badHost.ok, false);

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'ciryanna.github.io', action: 'other' }), { status: 200 });
    const badAction = await verifyTurnstile('secret-key', 'tok-2', '1.2.3.4', opts);
    assert.equal(badAction.ok, false);

    globalThis.fetch = async () =>
      new Response(JSON.stringify({ success: true, hostname: 'ciryanna.github.io', action: 'feedback' }), { status: 200 });
    const good = await verifyTurnstile('secret-key', 'tok-3', '1.2.3.4', opts);
    assert.equal(good.ok, true);

    // Worker /me-too enforces expectedAction: 'me-too'
    globalThis.fetch = async (url) => {
      if (String(url).includes('siteverify')) {
        return new Response(JSON.stringify({ success: true, hostname: 'ciryanna.github.io', action: 'feedback' }), { status: 200 });
      }
      return new Response('{}', { status: 200 });
    };
    const badMeToo = await worker.fetch(
      new Request('https://api.example.com/api/feedback/18/me-too', {
        method: 'POST',
        headers: { Origin: 'https://ciryanna.github.io', 'Content-Type': 'application/json' },
        body: JSON.stringify({ turnstileToken: 'tok-wrong-action' }),
      }),
      { ...baseEnv, TURNSTILE_SECRET_KEY: 'secret-key' },
    );
    assert.equal(badMeToo.status, 403);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('daily issue digest skips sending when no open issues exist (or only PRs exist)', async () => {
  const origFetch = globalThis.fetch;
  const sentEmails = [];

  globalThis.fetch = async (url) => {
    const u = String(url);
    assert.ok(u.includes('/issues?state=open'));
    return new Response(
      JSON.stringify([
        {
          number: 99,
          state: 'open',
          title: 'Open PR should be ignored',
          body: '',
          html_url: 'https://github.com/Ciryanna/Parmanna/pull/99',
          comments: 0,
          created_at: '2026-12-05T10:00:00Z',
          updated_at: '2026-12-05T10:00:00Z',
          closed_at: null,
          labels: [],
          pull_request: {},
        },
      ]),
      { status: 200 },
    );
  };

  try {
    const env = {
      ...baseEnv,
      DIGEST_FROM: 'notice@wljxjy.cn',
      DIGEST_FROM_NAME: '高中物理教学举要 · Issue 提醒',
      DIGEST_TO: 'elwina_work@126.com,wljxjy2611@163.com',
      EMAIL: {
        async send(msg) {
          sentEmails.push(msg);
          return { messageId: 'should-not-send' };
        },
      },
    };

    const res = await runDailyIssueDigest(env, new Date('2026-12-05T13:00:00Z'));
    assert.equal(res.sent, false);
    assert.equal(res.skippedReason, 'no-open-issues');

    await worker.scheduled({ scheduledTime: Date.parse('2026-12-05T13:00:00Z'), cron: '0 13 * * *' }, env);
    assert.equal(sentEmails.length, 0);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('daily issue digest formats Beijing date, includes all open issues, escapes HTML, and emails both recipients', async () => {
  const origFetch = globalThis.fetch;
  const sentEmails = [];

  const mockOpenItems = [
    {
      number: 31,
      state: 'open',
      title: '[纠错] 3.1 重力公式 <script>alert(1)</script>',
      body: '公式写法建议调整',
      html_url: 'https://github.com/Ciryanna/Parmanna/issues/31',
      comments: 2,
      created_at: '2026-12-03T12:00:00Z',
      updated_at: '2026-12-05T08:30:00Z',
      closed_at: null,
      labels: [{ name: '内容反馈' }, { name: '待人工复核' }],
      user: { login: 'teacher-a' },
      assignees: [{ login: 'Qc-liu0608' }],
    },
    {
      number: 32,
      state: 'open',
      title: '网站首页排版建议',
      body: '无标签普通 Issue',
      html_url: 'https://github.com/Ciryanna/Parmanna/issues/32',
      comments: 0,
      created_at: '2026-12-05T12:15:00Z',
      updated_at: '2026-12-05T12:15:00Z',
      closed_at: null,
      labels: [],
      user: { login: 'elwina' },
      assignees: [],
    },
    {
      number: 34,
      state: 'open',
      title: 'PR should be excluded',
      body: '',
      html_url: 'https://github.com/Ciryanna/Parmanna/pull/34',
      comments: 0,
      created_at: '2026-12-05T12:00:00Z',
      updated_at: '2026-12-05T12:00:00Z',
      closed_at: null,
      labels: [],
      pull_request: {},
    },
  ];

  globalThis.fetch = async (url) => {
    const u = String(url);
    assert.ok(u.includes('/issues?state=open'));
    assert.ok(!u.includes('labels='));
    return new Response(JSON.stringify(mockOpenItems), { status: 200 });
  };

  try {
    const env = {
      ...baseEnv,
      DIGEST_FROM: 'notice@wljxjy.cn',
      DIGEST_FROM_NAME: '高中物理教学举要 · Issue 提醒',
      DIGEST_TO: 'elwina_work@126.com,wljxjy2611@163.com',
      EMAIL: {
        async send(msg) {
          sentEmails.push(msg);
          return { messageId: 'msg-123' };
        },
      },
    };

    const preview = buildDigestEmail(mockOpenItems.slice(0, 2), env, new Date('2026-12-05T13:00:00Z'));
    assert.equal(preview.subject, '[高中物理教学举要] 今日有 2 条待处理 Issue（2026-12-05）');
    assert.ok(!preview.html.includes('<script>'));
    assert.ok(preview.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));

    await worker.scheduled({ scheduledTime: Date.parse('2026-12-05T13:00:00Z'), cron: '0 13 * * *' }, env);
    assert.equal(sentEmails.length, 1);
    const mail = sentEmails[0];
    assert.deepEqual(mail.from, { email: 'notice@wljxjy.cn', name: '高中物理教学举要 · Issue 提醒' });
    assert.deepEqual(mail.to, ['elwina_work@126.com', 'wljxjy2611@163.com']);
    assert.equal(mail.subject, '[高中物理教学举要] 今日有 2 条待处理 Issue（2026-12-05）');
    assert.match(mail.html, /#31/);
    assert.match(mail.html, /#32/);
    assert.ok(!mail.html.includes('#34'));
    assert.match(mail.html, /https:\/\/ciryanna\.github\.io\/Parmanna\/feedback\//);
    assert.match(mail.text, /#31/);
    assert.match(mail.text, /#32/);
    assert.ok(!mail.text.includes('#34'));
  } finally {
    globalThis.fetch = origFetch;
  }
});
