import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "parmanna-feedback",
		compatibilityDate: "2026-09-30",
		entrypoint,
		env: {
			AI: bindings.ai(),
			GITHUB_OWNER: bindings.text("Ciryanna"),
			GITHUB_REPO: bindings.text("Parmanna"),
			SITE_URL: bindings.text("https://ciryanna.github.io/Parmanna/"),
			ALLOWED_ORIGINS: bindings.text("https://ciryanna.github.io,http://localhost:4321,http://127.0.0.1:4321"),
			AI_MODEL: bindings.text("@cf/google/gemma-4-26b-a4b-it"),
			CACHE_TTL_SECONDS: bindings.text("180"),
		},
	},
});
