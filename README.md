# thibaultvieux-blog

The blog at [blog.thibaultvieux.com](https://blog.thibaultvieux.com). It is an [EmDash](https://emdashcms.com) site built from the official blog template: Astro on a Cloudflare Worker, with D1 for content and R2 for media. Posts are written in the admin panel at [`/_emdash/admin`](https://blog.thibaultvieux.com/_emdash/admin) in English, French and Japanese.

The portfolio at [thibaultvieux.com](https://thibaultvieux.com) is a separate Worker. It reads the post list from this site (see [Feeds for other sites](#feeds-for-other-sites)) and links here.

## Pages

English is the default language and has no prefix. French lives under `/fr`, Japanese under `/ja`.

| Page | English | French | Japanese |
|---|---|---|---|
| Home | `/` | `/fr` | `/ja` |
| All posts | `/posts` | `/fr/posts` | `/ja/posts` |
| Post | `/posts/:slug` | `/fr/posts/:slug` | `/ja/posts/:slug` |
| Category | `/category/:slug` | `/fr/category/:slug` | `/ja/category/:slug` |
| Tag | `/tag/:slug` | `/fr/tag/:slug` | `/ja/tag/:slug` |
| Search | `/search` | `/fr/search` | `/ja/search` |
| Static page | `/pages/:slug` | `/fr/pages/:slug` | `/ja/pages/:slug` |
| RSS | `/rss.xml` | `/fr/rss.xml` | `/ja/rss.xml` |
| Post list (JSON) | `/api/posts.json` | `/fr/api/posts.json` | `/ja/api/posts.json` |

There is one set of page files in `src/pages`. A `/fr/…` or `/ja/…` request has no page of its own, so Astro rewrites it to the unprefixed page, which then renders in `Astro.currentLocale` (`i18n.routing.fallbackType: "rewrite"` in `astro.config.mjs`).

## Write a post

1. Open [`/_emdash/admin`](https://blog.thibaultvieux.com/_emdash/admin) and sign in with your passkey.
2. Go to **Posts** and select **New**. Write it in English first.
3. Fill in **Title**, **Excerpt** (shown on cards and in the feeds), **Featured Image** (the cover) and the content. Type `/` in the editor for images, galleries and code blocks.
4. For a code block, set its language (for example `rust`) to get syntax highlighting. The languages that highlight are listed in `src/utils/highlight.ts`; anything else shows as plain text.
5. Pick a category, tags and a byline in the sidebar.
6. Select **Publish**.

The post is live at `/posts/<slug>`, in `/rss.xml` and in `/api/posts.json` straight away: publishing purges the cached copies (see [Caching](#caching)).

## Translate a post

Each translation is its own entry, with its own slug, status and history. It is linked to the original, so the language switcher and the `hreflang` tags find it.

1. Open the English post in the admin.
2. In the sidebar's **Translations** panel, select **Translate** next to French or Japanese. EmDash creates a draft that starts as a copy of the English post.
3. Translate the title, excerpt and content. Keep the slug the same as the English one unless you have a reason to change it: the portfolio builds its links from the slug in each locale's feed, so either choice works, but one slug is easier to follow.
4. Select **Publish**. Repeat for the other language.

Until a post is translated, `/fr/posts/<slug>` and `/ja/posts/<slug>` show the English post with a one-line notice, and the post is left out of the French and Japanese lists and feeds.

What else is translated, and where:

| What | Where |
|---|---|
| Categories and tags | **Taxonomies** in the admin. A term has one row per language. A term with no translation falls back to its English label. |
| Navigation menu | **Menus** in the admin. There is one `primary` menu per language, and the French and Japanese ones link to `/fr/…` and `/ja/…`. |
| Sidebar and footer widgets | **Widgets** in the admin. EmDash does not translate widget areas, so each language has its own: `sidebar` and `footer` for English, `sidebar-fr`, `footer-fr`, `sidebar-ja`, `footer-ja` for the others. |
| Author | **Bylines** in the admin. An author only shows on a translated post when the byline exists in that language. |
| Buttons, labels, empty states | `src/utils/i18n.ts`. These belong to the template, not to the CMS. |
| Site tagline | The English one is in **Settings**. The French and Japanese ones are the `site.tagline` entries in `src/utils/i18n.ts`. |

To add a language, add it to `i18n.locales` in `astro.config.mjs` and to `LOCALES`, `LOCALE_NAMES` and the message tables in `src/utils/i18n.ts`, then create its menu and widget areas in the admin.

## Feeds for other sites

Both feeds are public: no token, no cookie. They send `Access-Control-Allow-Origin: *`, so a browser on another origin can read them, and a server-side `fetch` works the same way. Cloudflare keeps them for a day and drops them as soon as a post is published, unpublished or deleted, so readers never need to poll or receive a webhook. Browsers keep them for five minutes (`Cache-Control: public, max-age=300`).

### JSON

```
GET https://blog.thibaultvieux.com/api/posts.json        English
GET https://blog.thibaultvieux.com/fr/api/posts.json     French
GET https://blog.thibaultvieux.com/ja/api/posts.json     Japanese
```

`?locale=fr` on any of them selects the locale too. Published posts only, newest first.

| Query parameter | Default | Meaning |
|---|---|---|
| `locale` | from the URL prefix | `en`, `fr` or `ja`. Anything else is a 400. |
| `limit` | `20` | Posts per page, 1 to 50. |
| `cursor` | none | The `nextCursor` of the previous page. |

Response:

```jsonc
{
  "locale": "fr",
  // The same list in every locale
  "locales": {
    "en": "https://blog.thibaultvieux.com/api/posts.json",
    "fr": "https://blog.thibaultvieux.com/fr/api/posts.json",
    "ja": "https://blog.thibaultvieux.com/ja/api/posts.json"
  },
  "posts": [
    {
      // Same value for every translation of this post
      "id": "01M9E308XM3RWZS1W96JBC2G14",
      "slug": "home-automation-with-raspberry-pi",
      "locale": "fr",
      "title": "Automatisation domestique avec Raspberry Pi",
      "excerpt": "D'un bricolage familial à un système Rust en temps réel",
      // Absolute URL of the post in this locale
      "url": "https://blog.thibaultvieux.com/fr/posts/home-automation-with-raspberry-pi",
      "publishedAt": "2025-08-12T12:00:00.000Z",
      "updatedAt": "2025-08-12T12:00:00.000Z",
      // Minutes
      "readingTime": 3,
      // null when the post has no featured image
      "cover": {
        // Absolute URL of the original file, readable without authentication.
        // Fine for <img> and for a server-side fetch; it sends no CORS header,
        // so a browser fetch() from another origin cannot read its bytes.
        "url": "https://blog.thibaultvieux.com/_emdash/api/media/file/01M9E307RMAAGC8CP883NECKGY.webp",
        "alt": "Carte Remote GPIO",
        "width": 1024,
        "height": 576,
        "mimeType": "image/webp"
      },
      "categories": [{ "slug": "projects", "label": "Projets" }],
      "tags": [{ "slug": "rust", "label": "Rust" }],
      "authors": ["Thibault Vieux"]
    }
  ],
  // Pass as ?cursor= for the next page; null on the last page
  "nextCursor": null
}
```

An error is `{ "error": "<message>" }` with status 400.

A post that has no translation in the requested locale is not in that locale's list. To show every post in French with English as a fallback, fetch both lists and match them on `id`.

### RSS

```
GET https://blog.thibaultvieux.com/rss.xml        English
GET https://blog.thibaultvieux.com/fr/rss.xml     French
GET https://blog.thibaultvieux.com/ja/rss.xml     Japanese
```

RSS 2.0 with the 20 newest posts. Each `<item>` has `title`, `link`, `guid`, `pubDate`, `description` (the excerpt), `dc:creator`, one `category` per category and tag, and the cover image twice: as `<media:content url="…" medium="image" type="…" width="…" height="…">` with the alt text in `<media:description>`, and as `<enclosure url="…" type="…">` for readers that only know enclosures.

### Old portfolio URLs

The first post used to live on the portfolio. Redirect its old URLs like this:

| From | To |
|---|---|
| `https://thibaultvieux.com/blog/gpio` | `https://blog.thibaultvieux.com/posts/home-automation-with-raspberry-pi` |
| `https://thibaultvieux.com/fr/blog/gpio` | `https://blog.thibaultvieux.com/fr/posts/home-automation-with-raspberry-pi` |
| `https://thibaultvieux.com/ja/blog/gpio` | `https://blog.thibaultvieux.com/ja/posts/home-automation-with-raspberry-pi` |

## Develop locally

```bash
bun install
bun dev
```

`bun dev` runs the site at http://localhost:4321 against a local D1 database and R2 bucket in `.cloudflare/state/`. (Before the move to `cf`, local data lived in `.wrangler/state/`; copy `.wrangler/state/v3` to `.cloudflare/state/v3` to keep it.) On a fresh checkout, open http://localhost:4321/_emdash/api/setup/dev-bypass?content=1 once: it applies `seed/seed.json`, including the first post in three languages, and signs you in as a development admin. Then run the same fixes production got:

```bash
npx cf d1 raw 821d61fd-cffc-4683-8729-9c4e53103caf --local --sql "$(cat scripts/post-seed.sql)"
```

| Command | What it does |
|---|---|
| `bun dev` | Development server |
| `bun run typecheck` | `astro check` |
| `bun run build` | Production build into `.cloudflare/output/` |
| `bun run deploy` | `cf deploy` (builds, then uploads), then purges the cache |
| `bun run types` | `cf workers types`: binding types in `.cloudflare/types/` (dev, build and `astro check` also write them) |

CI (`.github/workflows/ci.yml`) validates the seed, typechecks, builds and dry-runs `cf deploy` on every pull request and push to `main`. It installs the Node major in `.node-version` and the Bun version in `package.json`'s `packageManager`.

[Renovate](https://docs.renovatebot.com/) (`renovate.json`) opens dependency PRs on Monday mornings (Tokyo time) and merges minor and patch updates once CI passes. Major updates and the `emdash` group wait for a person. Merging does not deploy: run `bun run deploy` to ship an update.

`.env` holds `EMDASH_ENCRYPTION_KEY` for local development. It is gitignored. Copy `.env.example` and generate a key if you don't have one.

## Deploy

```bash
bun run deploy
```

This builds the site and uploads the Worker `thibaultvieux-blog` to the Cloudflare account in `cloudflare.config.ts`. Content and media live in D1 and R2 and are not touched by a deploy.

Then it purges Cloudflare's cache for `blog.thibaultvieux.com` (`bun run purge`), because cached pages keep pointing to the previous build's stylesheets and images. Deploy and purge use the [`cf` CLI](https://developers.cloudflare.com/cf/), signed in with `cf auth login`. `cf` runs on Node.js, not Bun: call it as `npx cf` or the global `cf`, never `bunx cf`. The rest of the `thibaultvieux.com` zone, such as the portfolio, is left alone.

After an EmDash upgrade, pending database migrations run on the first request. Until they finish, pages answer 503 "Database migrations are required"; on the empty database that took about two minutes. To watch them, or to apply them before deploying, run `bunx emdash migrate --status --d1 821d61fd-cffc-4683-8729-9c4e53103caf --account-id 27545095cf091397123f110c37709faf` with `CLOUDFLARE_API_TOKEN` set (see [core migrations](https://docs.emdashcms.com/deployment/core-migrations/)).

| Resource | Name | Binding |
|---|---|---|
| Worker | `thibaultvieux-blog` | |
| Custom domain | `blog.thibaultvieux.com` | |
| D1 database | `thibaultvieux-blog` (`821d61fd-cffc-4683-8729-9c4e53103caf`) | `DB` |
| R2 bucket | `thibaultvieux-blog-media` | `MEDIA` |
| KV namespace | `thibaultvieux-blog-session` (`c94daa5ee7634533a3ca54387d3b800d`), for sessions | `SESSION` |
| Durable Object | `EmDashRoom`, for co-editing | `EMDASH_ROOMS` |
| Cron Trigger | every minute, for scheduled publishing and maintenance | |

Worker secrets, set with `cf workers secrets update <NAME> --worker thibaultvieux-blog` and never committed:

| Secret | Purpose |
|---|---|
| `EMDASH_ENCRYPTION_KEY` | Encrypts plugin settings stored in D1. Keep a copy somewhere safe: D1 backups are useless for those settings without it. |
| `SETUP_KEY` | Unlocks the setup wizard. See below. Delete it once you have an admin account. |

The Worker is about 6 MB compressed, which is over the 3 MB limit of the Workers Free plan, so the account needs Workers Paid.

## Caching

The Worker runs behind [Workers Cache](https://developers.cloudflare.com/workers/cache/), turned on by `cache: { provider: cacheCloudflare() }` in `astro.config.mjs` (the adapter adds `cache: { enabled: true }` to the deployed Worker config). A cached page, feed or image is served without running the Worker or reading D1 and R2.

| What | Kept for | Dropped early when |
|---|---|---|
| Pages | 2 hours (Cloudflare's default for a cache hint without a lifetime) | A post or page on it is published, unpublished, scheduled or deleted; settings, menus, categories or tags change |
| `/api/posts.json`, `/rss.xml` | 1 day, then served stale for up to 7 days while refreshing | A post is published, unpublished, scheduled or deleted; a category, tag or the settings change |
| Media files under `/_emdash/api/media/file/` | 1 year | The image is replaced or deleted |

EmDash does the dropping itself (`cache.purge` on the tags each response carries), so there is no webhook to configure. Byline renames purge nothing and show up when the entry expires. Responses for a signed-in user and preview links are never stored. Each deploy starts with an empty cache, because the Worker version is part of the cache key.

Purges are limited to 5 a minute (burst 25) on the Free plan. A purge that is refused fails silently, and the old copy stays until it expires, so after a bulk edit of many posts, wait a minute and save the last one again.

## The admin and the setup lock

The admin at `/_emdash/admin` uses EmDash's passkey sign-in. There are no passwords.

EmDash makes whoever finishes the setup wizard the first administrator, and on a new site the wizard is open to every visitor. To close that window, `src/worker.ts` answers 404 on the wizard's page and API unless the request carries the `SETUP_KEY` secret. To create the first admin account:

1. Open `https://blog.thibaultvieux.com/_emdash/admin/setup?setup_key=<SETUP_KEY>`. The key moves into a cookie that lasts an hour.
2. Follow the wizard: confirm the site title, enter your email, register a passkey. Do this on `blog.thibaultvieux.com`: a passkey only works on the domain that created it.
3. Add a second passkey from another device under your account settings, so losing one device does not lock you out. Email is not configured, so there is no magic-link recovery.
4. Delete the key: `cf workers secrets delete SETUP_KEY --worker thibaultvieux-blog`.

Once an admin exists, EmDash refuses setup by itself, with or without the key.

## Set up from nothing

Only needed to recreate the site on an empty account.

1. Enable R2 for the account in the Cloudflare dashboard, then create the resources and put the D1 id in `cloudflare.config.ts` (the sessions KV binding too, or drop its `id` to let `cf deploy` create one):

   ```bash
   cf d1 create --name thibaultvieux-blog
   cf r2 buckets create --name thibaultvieux-blog-media
   ```

2. Deploy, then set the secrets:

   ```bash
   bun run deploy
   cf workers secrets update EMDASH_ENCRYPTION_KEY --worker thibaultvieux-blog   # paste the value from .env
   openssl rand -hex 32 | tee .setup-key | cf workers secrets update SETUP_KEY --worker thibaultvieux-blog --type secret_text
   ```

   `.setup-key` is gitignored.

3. Load the first post. The seed embeds the images in `seed/assets/` in the Worker and stores them in R2. Repeat the request until `data.seedComplete` is `true`: a large seed is applied over several requests.

   ```bash
   curl -X POST https://blog.thibaultvieux.com/_emdash/api/setup \
     -H "x-setup-key: $(cat .setup-key)" \
     -H "content-type: application/json" \
     -H "x-emdash-request: 1" \
     -d '{"title":"Thibault Vieux","tagline":"Notes on software, hardware and things I build.","includeContent":true}'
   ```

4. Fix what a seed file cannot express, the original publication date and the author's French and Japanese bylines:

   ```bash
   cf d1 raw <DATABASE_ID> --sql "$(cat scripts/post-seed.sql)"
   ```

5. Create the admin account as described in [The admin and the setup lock](#the-admin-and-the-setup-lock).

## Where things are

| Path | What it holds |
|---|---|
| `astro.config.mjs` | Astro, the EmDash integration, locales, fonts |
| `cloudflare.config.ts` | Worker name, domain, bindings, secrets |
| `src/worker.ts` | Worker entry point and the setup lock |
| `src/layouts/Base.astro` | Page shell: header, footer, language switcher |
| `src/pages/` | One file per route, shared by all three languages |
| `src/pages/api/posts.json.ts`, `src/pages/rss.xml.ts` | The two feeds |
| `src/utils/i18n.ts` | Locales and interface strings |
| `src/utils/post-feed.ts` | Post summaries shared by the feeds |
| `src/utils/highlight.ts`, `src/components/CodeBlock.astro` | Syntax highlighting for code blocks |
| `src/styles/theme.css` | Design token overrides. The template's design is unchanged. |
| `seed/seed.json`, `seed/assets/` | Content model, menus, widgets and the first post |
| `scripts/post-seed.sql` | One-off fixes applied after the seed |

## See also

- [EmDash documentation](https://docs.emdashcms.com/)
- [Internationalization in EmDash](https://docs.emdashcms.com/guides/internationalization/)
- [Deploy EmDash to Cloudflare](https://docs.emdashcms.com/deployment/cloudflare/)
