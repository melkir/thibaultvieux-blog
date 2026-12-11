/**
 * GET /api/posts.json
 *
 * Public list of published posts with their cover images, newest first.
 * Readable without authentication, from a server or from a browser on another
 * origin. See "Feeds for other sites" in the README for the response shape.
 *
 * Locale: /api/posts.json is English, /fr/api/posts.json French,
 * /ja/api/posts.json Japanese. `?locale=fr` on any of them does the same.
 */

import type { APIRoute } from "astro";

import { LOCALES } from "../../utils/i18n";
import {
	cacheFeed,
	FEED_DEFAULT_LIMIT,
	FEED_HEADERS,
	FEED_MAX_LIMIT,
	feedAlternates,
	feedLocale,
	feedPreflight,
	listPosts,
} from "../../utils/post-feed";

export const prerender = false;

function json(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: {
			"Content-Type": "application/json; charset=utf-8",
			...FEED_HEADERS,
			...(status === 200 ? {} : { "Cache-Control": "no-store" }),
		},
	});
}

export const GET: APIRoute = async (context) => {
	const locale = feedLocale(context);
	if (!locale) {
		return json({ error: `Unknown locale. Use one of: ${LOCALES.join(", ")}.` }, 400);
	}

	const params = context.url.searchParams;
	const limitParam = params.get("limit");
	const limit = limitParam === null ? FEED_DEFAULT_LIMIT : Number(limitParam);
	if (!Number.isInteger(limit) || limit < 1 || limit > FEED_MAX_LIMIT) {
		return json({ error: `limit must be a whole number from 1 to ${FEED_MAX_LIMIT}.` }, 400);
	}

	const list = await listPosts(context, locale, {
		limit,
		cursor: params.get("cursor") || undefined,
	});
	const origin = (context.site ?? new URL(context.url.origin)).origin;
	cacheFeed(context, list.cacheHint);

	return json({
		locale: list.locale,
		locales: feedAlternates("/api/posts.json", origin),
		posts: list.posts,
		nextCursor: list.nextCursor,
	});
};

export const OPTIONS: APIRoute = () => feedPreflight();
