import { createBundledHighlighter, createSingletonShorthands } from "@shikijs/core";
import { createJavaScriptRegexEngine } from "@shikijs/engine-javascript";

const javascript = () => import("@shikijs/langs/javascript");
const markdown = () => import("@shikijs/langs/markdown");
const python = () => import("@shikijs/langs/python");
const rust = () => import("@shikijs/langs/rust");
const shellscript = () => import("@shikijs/langs/shellscript");
const typescript = () => import("@shikijs/langs/typescript");
const yaml = () => import("@shikijs/langs/yaml");

// Only these grammars are bundled into the Worker. Each one is loaded the
// first time a code block asks for it. To highlight another language, add it
// here under the name editors type in the code block's language field.
const langs = {
	bash: shellscript,
	css: () => import("@shikijs/langs/css"),
	go: () => import("@shikijs/langs/go"),
	html: () => import("@shikijs/langs/html"),
	javascript,
	js: javascript,
	json: () => import("@shikijs/langs/json"),
	jsx: () => import("@shikijs/langs/jsx"),
	markdown,
	md: markdown,
	py: python,
	python,
	rs: rust,
	rust,
	sh: shellscript,
	shell: shellscript,
	sql: () => import("@shikijs/langs/sql"),
	toml: () => import("@shikijs/langs/toml"),
	ts: typescript,
	tsx: () => import("@shikijs/langs/tsx"),
	typescript,
	yaml,
	yml: yaml,
};

const { codeToHtml } = createSingletonShorthands(
	createBundledHighlighter({
		// The JavaScript regex engine needs no WebAssembly, which keeps it
		// usable inside a Worker.
		engine: () => createJavaScriptRegexEngine(),
		langs,
		themes: {
			"github-dark": () => import("@shikijs/themes/github-dark"),
			"github-light": () => import("@shikijs/themes/github-light"),
		},
	}),
);

const isKnown = (lang: string): lang is keyof typeof langs => Object.hasOwn(langs, lang);

/**
 * Highlights code once for both color schemes. Every token color is written
 * as `light-dark(<light>, <dark>)`, so it follows the same `color-scheme`
 * switch as the rest of the site. Unknown languages render as plain text.
 */
export function highlight(code: string, language: string | undefined): Promise<string> {
	const lang = (language ?? "").toLowerCase();
	return codeToHtml(code, {
		lang: isKnown(lang) ? lang : "text",
		themes: { light: "github-light", dark: "github-dark" },
		defaultColor: "light-dark()",
	});
}
