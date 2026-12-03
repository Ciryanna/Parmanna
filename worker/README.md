# Parmanna 站内反馈网关（Cloudflare Worker）

负责接收网站端提交的「纠错」与「增补」反馈，完成防刷、Workers AI 审核与语义判重，并将结果写入 GitHub Issues；同时提供带边缘缓存的 `/api/feedback` 接口供勘误看板和节页提示使用。

## 1. 在 GitHub 仓库创建标签（仅需一次）

建议使用 GitHub CLI (`gh`) 或在网页端 `Issues → Labels` 预先创建以下标签：

```bash
gh label create "内容反馈" --color "7B2CBF" --description "网站内或模板提交的教材内容反馈（看板数据源）"
gh label create "反馈:纠错" --color "D93F0B" --description "内容错漏、公式/概念/排版/失效链接"
gh label create "反馈:增补" --color "0E8A16" --description "新增素材、直达链接、探究任务、情境、例题等"
gh label create "来源:站内" --color "1D76DB" --description "通过网站轻量批注提交"
gh label create "多人反馈" --color "FBCA04" --description "多位教师/读者反馈了同一问题"
gh label create "待人工复核" --color "C5DEF5" --description "AI 审核降级或需维护者复核"
gh label create "程序:缺陷" --color "B60205" --description "网站、PDF 或构建脚本程序问题（不进内容看板）"
gh label create "册:必修一" --color "1F7F7D"
gh label create "册:必修二" --color "356E98"
gh label create "册:必修三" --color "806496"
gh label create "册:选择性必修一" --color "965665"
gh label create "册:选择性必修二" --color "8E603F"
gh label create "册:选择性必修三" --color "5C7A5A"
```

## 2. 本地开发与测试

```bash
cd worker
npm install
cp .dev.vars.example .dev.vars   # 填入拥有 Issues 读写权限的 GitHub Fine-grained PAT
npm test                         # 运行单元测试
npm run typecheck                # 生成 Worker 类型并校验 TypeScript
npm run dev                      # 启动本地 Worker（默认 http://localhost:8787）
```

在仓库根目录联调前端与本地 Worker：

```bash
FEEDBACK_API=http://localhost:8787 npm run build:site
npm run serve
```

## 3. 绑定自定义域名并上线

1. 在 Cloudflare Dashboard 为你的自定义域名绑定 Worker 路由（例如 `feedback-api.你的域名.com/*`）。
2. 在 `worker/cloudflare.config.ts` 中核对 `ALLOWED_ORIGINS`（包含主站域名与自定义域名）。
3. 配置线上 Secret 并部署：
   ```bash
   cd worker
   npx wrangler secret put GITHUB_TOKEN --name parmanna-feedback
   npx wrangler secret put TURNSTILE_SECRET_KEY --name parmanna-feedback
   npm run deploy
   ```
4. 将自定义域名和 Turnstile Site Key 填入仓库根目录 `book.yml` 的 `反馈接口` 与 `Turnstile公钥`，推送后 GitHub Actions 会自动重新发布站点。
