-- One-off fixes applied right after the seed, for what a seed file cannot express.
-- Safe to run more than once.
--
--   bunx wrangler d1 execute thibaultvieux-blog --remote --file scripts/post-seed.sql
--
-- (use --local instead of --remote for the `astro dev` database)

-- 1. The seed stamps every entry with the time it is applied. The first post
--    was originally published on August 12, 2025.
UPDATE ec_posts
SET published_at = '2025-08-12T12:00:00.000Z',
    created_at = '2025-08-12T12:00:00.000Z'
WHERE slug = 'home-automation-with-raspberry-pi';

-- 2. Bylines are per locale and an author only shows on a translation when the
--    byline exists in that locale. Seed files create bylines in the default
--    locale only, so add the French and Japanese rows of the same group.
INSERT OR IGNORE INTO _emdash_bylines
	(id, slug, display_name, website_url, is_guest, created_at, updated_at, locale, translation_group)
SELECT '01JBLG0THBVXFR0000000000FR', slug, display_name, 'https://thibaultvieux.com/fr', is_guest, created_at, updated_at, 'fr', translation_group
FROM _emdash_bylines WHERE slug = 'thibault-vieux' AND locale = 'en';

INSERT OR IGNORE INTO _emdash_bylines
	(id, slug, display_name, website_url, is_guest, created_at, updated_at, locale, translation_group)
SELECT '01JBLG0THBVXJA0000000000JA', slug, display_name, 'https://thibaultvieux.com/ja', is_guest, created_at, updated_at, 'ja', translation_group
FROM _emdash_bylines WHERE slug = 'thibault-vieux' AND locale = 'en';
