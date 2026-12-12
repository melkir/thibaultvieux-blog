import { bindings, defineConfig, exports, triggers } from "cf/config";

// Read by `cf deploy`, `astro dev` and `astro build` (through the Cloudflare
// adapter). The adapter adds the IMAGES and ASSETS bindings itself, and turns
// on Workers Cache because astro.config.mjs uses cacheCloudflare().
export default defineConfig({
	accountId: "27545095cf091397123f110c37709faf",
	worker: {
		name: "thibaultvieux-blog",
		// @astrojs/cloudflare v15 needs 2026-08-04 or later.
		compatibilityDate: "2026-12-01",
		compatibilityFlags: ["nodejs_compat"],
		entrypoint: "./src/worker.ts",
		// The blog is served from its own domain only
		domains: ["blog.thibaultvieux.com"],
		workersDev: false,
		previewUrls: false,
		observability: { enabled: true },
		triggers: [
			// General maintenance cron trigger
			triggers.scheduled({ schedule: "* * * * *" }),
		],
		env: {
			DB: bindings.d1({
				name: "thibaultvieux-blog",
				id: "821d61fd-cffc-4683-8729-9c4e53103caf",
			}),
			MEDIA: bindings.r2({ name: "thibaultvieux-blog-media" }),
			// Astro sessions. Wrangler created this namespace on the first deploy;
			// pinned so `cf deploy` keeps it instead of provisioning a new one.
			SESSION: bindings.kv({ id: "c94daa5ee7634533a3ca54387d3b800d" }),
			// Co-editing rooms, one Durable Object per entry being edited.
			// EmDash looks the namespace up by this binding name.
			EMDASH_ROOMS: bindings.durableObject({
				worker: "thibaultvieux-blog",
				exportName: "EmDashRoom",
			}),
			// Set outside this file (see README). SETUP_KEY is optional and read
			// by src/worker.ts only while the setup lock is in place.
			EMDASH_ENCRYPTION_KEY: bindings.secret(),
		},
		exports: {
			EmDashRoom: exports.durableObject({ storage: "sqlite" }),
		},
	},
});
