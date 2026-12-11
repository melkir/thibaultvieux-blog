import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { Features } from "lightningcss";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	// Workers Cache serves public pages, feeds and media without running the
	// Worker. EmDash purges the matching tags when a post is published,
	// unpublished, scheduled or deleted, or an image is replaced, so a change
	// shows up straight away. Pages and the feeds set their own tags and
	// lifetimes; signed-in and preview responses are never stored.
	cache: { provider: cacheCloudflare() },
	// English is served unprefixed (/posts/...), French and Japanese under
	// /fr/ and /ja/. EmDash reads the same block for its locale list. Do not
	// prefix the default locale: that breaks the admin at /_emdash/admin.
	// A /fr/ or /ja/ URL has no page file of its own: Astro rewrites it to the
	// unprefixed page, which renders in Astro.currentLocale.
	i18n: {
		defaultLocale: "en",
		locales: ["en", "fr", "ja"],
		fallback: { fr: "en", ja: "en" },
		routing: { fallbackType: "rewrite" },
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	vite: {
		css: {
			// Keep light-dark() native so the footer theme switcher works in
			// production. For older browsers, Lightning CSS otherwise rewrites
			// it into variables that follow only prefers-color-scheme, which the
			// :root.light / :root.dark color-scheme rules in Base.astro can't
			// reach. Browsers without light-dark() get the light fallback in
			// tokens.css.
			lightningcss: { exclude: Features.LightDark },
		},
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
		}),
	],
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Inter",
			cssVariable: "--font-body",
			weights: [400, 500, 600, 700],
			fallbacks: ["sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "JetBrains Mono",
			cssVariable: "--font-mono",
			weights: [400, 500],
			fallbacks: ["monospace"],
		},
	],
	devToolbar: { enabled: false },
});
