/**
 * Post summaries for machine readers: the JSON endpoint at /api/posts.json and
 * the RSS feed at /rss.xml. Both are public and exist in every locale.
 */

import type { APIContext } from "astro";
import { getEmDashCollection } from "emdash";

import { DEFAULT_LOCALE, LOCALES, isLocale, localePath, type Locale } from "./i18n";
import { getReadingTime } from "./reading-time";

export interface PostCover {
	/** Absolute URL of the original image file. */
	url: string;
	alt: string;
	width: number | null;
	height: number | null;
	mimeType: string | null;
}

export interface PostSummary {
	/** Same value for every translation of a post. Use it to match posts across locales. */
	id: string;
	slug: string;
	locale: Locale;
	title: string;
	excerpt: string;
	/** Absolute URL of the post page in this locale. */
	url: string;
	/** ISO 8601, UTC. */
	publishedAt: string;
	updatedAt: string;
	/** Estimated reading time in minutes. */
	readingTime: number;
	cover: PostCover | null;
	categories: Array<{ slug: string; label: string }>;
	tags: Array<{ slug: string; label: string }>;
	authors: string[];
}

export interface PostList {
	locale: Locale;
	posts: PostSummary[];
	/** Pass as `?cursor=` to get the next page. Null on the last page. */
	nextCursor: string | null;
}

export const FEED_DEFAULT_LIMIT = 20;
export const FEED_MAX_LIMIT = 50;

/**
 * The locale a feed request asks for: `?locale=fr` wins, then the /fr/ or
 * /ja/ URL prefix. Returns null for a `?locale=` value the site doesn't have.
 */
export function feedLocale(context: Pick<APIContext, "url" | "currentLocale">): Locale | null {
	const requested = context.url.searchParams.get("locale");
	if (requested !== null) return isLocale(requested) ? requested : null;
	return isLocale(context.currentLocale) ? context.currentLocale : DEFAULT_LOCALE;
}

type MediaValue = {
	src?: string;
	alt?: string;
	width?: number;
	height?: number;
	mimeType?: string;
	meta?: Record<string, unknown>;
};

function encodeStorageKey(key: string): string {
	return key.split("/").map(encodeURIComponent).join("/");
}

function resolveCover(
	image: MediaValue | undefined,
	origin: string,
	publicMediaUrl: ((storageKey: string) => string) | undefined,
): PostCover | null {
	if (!image) return null;
	const storageKey = typeof image.meta?.storageKey === "string" ? image.meta.storageKey : undefined;
	// Media Library files are addressed by storage key; images added by URL keep it in `src`.
	const path =
		image.src ||
		(storageKey
			? (publicMediaUrl?.(storageKey) ?? `/_emdash/api/media/file/${encodeStorageKey(storageKey)}`)
			: undefined);
	if (!path) return null;
	return {
		url: new URL(path, origin).href,
		alt: image.alt ?? "",
		width: image.width ?? null,
		height: image.height ?? null,
		mimeType: image.mimeType ?? null,
	};
}

type CollectionCacheHint = Awaited<ReturnType<typeof getEmDashCollection>>["cacheHint"];

export async function listPosts(
	context: Pick<APIContext, "url" | "site" | "locals">,
	locale: Locale,
	options: { limit?: number; cursor?: string } = {},
): Promise<PostList & { cacheHint: CollectionCacheHint }> {
	const origin = (context.site ?? new URL(context.url.origin)).origin;
	const publicMediaUrl = context.locals.emdash?.getPublicMediaUrl?.bind(context.locals.emdash);

	const { entries, nextCursor, cacheHint } = await getEmDashCollection("posts", {
		locale,
		orderBy: { published_at: "desc" },
		limit: options.limit ?? FEED_DEFAULT_LIMIT,
		cursor: options.cursor,
	});

	const posts: PostSummary[] = [];
	for (const entry of entries) {
		const { data } = entry;
		if (!data.slug || !data.publishedAt) continue;
		const terms = data.terms ?? {};
		const pick = (name: string) =>
			(terms[name] ?? []).map((term) => ({ slug: term.slug, label: term.label }));
		posts.push({
			// translationGroup is on every entry but missing from the generated types.
			id: (data as { translationGroup?: string | null }).translationGroup ?? data.id,
			slug: data.slug,
			locale,
			title: data.title,
			excerpt: data.excerpt ?? "",
			url: new URL(localePath(locale, `/posts/${data.slug}`), origin).href,
			publishedAt: data.publishedAt.toISOString(),
			updatedAt: data.updatedAt.toISOString(),
			readingTime: getReadingTime(data.content),
			cover: resolveCover(data.featured_image, origin, publicMediaUrl),
			categories: pick("category"),
			tags: pick("tag"),
			authors: (data.bylines ?? []).map((credit) => credit.byline.displayName),
		});
	}

	return { locale, posts, nextCursor: nextCursor ?? null, cacheHint };
}

/** URL of the same feed in every locale, keyed by locale. */
export function feedAlternates(path: string, origin: string): Record<Locale, string> {
	const urls = {} as Record<Locale, string>;
	for (const code of LOCALES) urls[code] = new URL(localePath(code, path), origin).href;
	return urls;
}

/**
 * Headers that let any site read the feeds from a browser. The feeds only
 * hold published content, so they are safe to share with every origin.
 */
export const FEED_HEADERS = {
	"Access-Control-Allow-Origin": "*",
	"Cache-Control": "public, max-age=300, s-maxage=300, stale-while-revalidate=86400",
} as const;

/**
 * Keeps a feed in Cloudflare's cache for a day. EmDash purges it sooner on
 * the tags below: `posts` when a post is published, unpublished, scheduled or
 * deleted, the taxonomy tags when a category or tag is renamed, and
 * `emdash:settings` for the RSS title. Byline renames purge nothing, so they
 * show up within the day.
 */
export function cacheFeed(
	context: Pick<APIContext, "cache">,
	cacheHint: CollectionCacheHint,
): void {
	if (!context.cache?.enabled) return;
	context.cache.set({
		maxAge: 86_400,
		swr: 604_800,
		tags: ["posts", "emdash:taxonomy:category", "emdash:taxonomy:tag", "emdash:settings"],
	});
	context.cache.set(cacheHint);
}

export function feedPreflight(): Response {
	return new Response(null, {
		status: 204,
		headers: {
			"Access-Control-Allow-Origin": "*",
			"Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
			"Access-Control-Allow-Headers": "*",
			"Access-Control-Max-Age": "86400",
		},
	});
}
