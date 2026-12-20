import { bindings, defineConfig, triggers } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "parmanna-feedback",
		compatibilityDate: "2026-09-30",
		entrypoint,
		domains: ["api.wljxjy.cn"],
		triggers: [
			triggers.scheduled({ schedule: "0 13 * * *" }),
		],
		env: {
			AI: bindings.ai(),
			EMAIL: bindings.sendEmail(),
			GITHUB_OWNER: bindings.text("Ciryanna"),
			GITHUB_REPO: bindings.text("Parmanna"),
			SITE_URL: bindings.text("https://wljxjy.cn/"),
			ALLOWED_ORIGINS: bindings.text("https://wljxjy.cn,https://www.wljxjy.cn,https://ciryanna.github.io,http://localhost:4321,http://127.0.0.1:4321"),
			AI_MODEL: bindings.text("@cf/qwen/qwen3.8-27b"),
			CACHE_TTL_SECONDS: bindings.text("180"),
			DIGEST_FROM: bindings.text("notice@wljxjy.cn"),
			DIGEST_FROM_NAME: bindings.text("高中物理教学举要 · Issue 提醒"),
			DIGEST_TO: bindings.text("elwina_work@126.com,wljxjy2611@163.com"),
		},
	},
});
