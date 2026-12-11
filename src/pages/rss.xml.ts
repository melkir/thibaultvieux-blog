/**
 * GET /rss.xml
 *
 * RSS 2.0 feed of the 20 newest posts, with each post's cover image as
 * `<media:content>` and `<enclosure>`. /rss.xml is English, /fr/rss.xml
 * French, /ja/rss.xml Japanese.
 */

import type { APIRoute } from "astro";
import { getSiteSettings } from "emdash";

import { localePath, localizedTagline } from "../utils/i18n";
import {
	cacheFeed,
	FEED_HEADERS,
	feedAlternates,
	feedLocale,
	feedPreflight,
	listPosts,
} from "../utils/post-feed";
import { resolveBlogSiteIdentity } from "../utils/site-identity";

export const prerender = false;

export const GET: APIRoute = async (context) => {
	const locale = feedLocale(context);
	if (!locale) return new Response("Unknown locale", { status: 400 });

	const siteUrl = context.site ?? new URL(context.url.origin);
	const identity = resolveBlogSiteIdentity(await getSiteSettings());
	const siteTitle = identity.siteTitle;
	const siteTagline = localizedTagline(locale, identity.siteTagline);
	const { posts, cacheHint } = await listPosts(context, locale, { limit: 20 });
	cacheFeed(context, cacheHint);

	const items = posts
		.map((post) => {
			const cover = post.cover
				? `
      <media:content url="${escapeXml(post.cover.url)}" medium="image"${attr("type", post.cover.mimeType)}${attr("width", post.cover.width)}${attr("height", post.cover.height)}>
        <media:description type="plain">${escapeXml(post.cover.alt)}</media:description>
      </media:content>
      <enclosure url="${escapeXml(post.cover.url)}" length="0" type="${escapeXml(post.cover.mimeType ?? "image/*")}"/>`
				: "";
			const categories = [...post.categories, ...post.tags]
				.map((term) => `\n      <category>${escapeXml(term.label)}</category>`)
				.join("");
			const authors = post.authors
				.map((name) => `\n      <dc:creator>${escapeXml(name)}</dc:creator>`)
				.join("");

			return `    <item>
      <title>${escapeXml(post.title || "Untitled")}</title>
      <link>${escapeXml(post.url)}</link>
      <guid isPermaLink="true">${escapeXml(post.url)}</guid>
      <pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
      <description>${escapeXml(post.excerpt)}</description>${authors}${categories}${cover}
    </item>`;
		})
		.join("\n");

	const alternates = Object.entries(feedAlternates("/rss.xml", siteUrl.origin))
		.filter(([code]) => code !== locale)
		.map(
			([code, href]) =>
				`\n    <atom:link href="${escapeXml(href)}" rel="alternate" type="application/rss+xml" hreflang="${code}"/>`,
		)
		.join("");

	const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(siteTitle)}</title>
    <description>${escapeXml(siteTagline)}</description>
    <link>${escapeXml(new URL(localePath(locale, "/"), siteUrl).href)}</link>
    <atom:link href="${escapeXml(new URL(localePath(locale, "/rss.xml"), siteUrl).href)}" rel="self" type="application/rss+xml"/>${alternates}
    <language>${locale}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>`;

	return new Response(rss, {
		headers: {
			"Content-Type": "application/rss+xml; charset=utf-8",
			...FEED_HEADERS,
		},
	});
};

export const OPTIONS: APIRoute = () => feedPreflight();

function attr(name: string, value: string | number | null): string {
	return value === null || value === "" ? "" : ` ${name}="${escapeXml(String(value))}"`;
}

const XML_ESCAPE_PATTERNS = [
	[/&/g, "&amp;"],
	[/</g, "&lt;"],
	[/>/g, "&gt;"],
	[/"/g, "&quot;"],
	[/'/g, "&apos;"],
] as const;

function escapeXml(str: string): string {
	let result = str;
	for (const [pattern, replacement] of XML_ESCAPE_PATTERNS) {
		result = result.replace(pattern, replacement);
	}
	return result;
}
