/**
 * Locales and interface strings for the public site.
 *
 * Content (posts, pages, menus, terms) is translated in EmDash. This file only
 * covers the template's own chrome: labels, buttons and empty states.
 *
 * LOCALES must match `i18n.locales` in astro.config.mjs.
 */

export const LOCALES = ["en", "fr", "ja"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Name of each language, written in that language. */
export const LOCALE_NAMES: Record<Locale, string> = {
	en: "English",
	fr: "Français",
	ja: "日本語",
};

export function isLocale(value: unknown): value is Locale {
	return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Narrows `Astro.currentLocale` to a supported locale. */
export function resolveLocale(value: string | undefined | null): Locale {
	return isLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Prefixes a site-relative path with the locale: `/posts` stays `/posts` in
 * English and becomes `/fr/posts` in French.
 */
export function localePath(locale: Locale, path: string): string {
	if (locale === DEFAULT_LOCALE) return path;
	return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/**
 * Widget areas are not translated by EmDash, so each locale has its own:
 * `sidebar` for English, `sidebar-fr` and `sidebar-ja` for the others.
 */
export function widgetAreaName(locale: Locale, name: string): string {
	return locale === DEFAULT_LOCALE ? name : `${name}-${locale}`;
}

const TRAILING_SLASH = /\/$/;

/**
 * The path the visitor requested, locale prefix included and without a
 * trailing slash. A /fr/ or /ja/ request is rewritten to the unprefixed page,
 * so `Astro.url.pathname` no longer has the prefix there.
 */
export function requestPath(astro: { originPathname: string }): string {
	return astro.originPathname.replace(TRAILING_SLASH, "") || "/";
}

const en = {
	"site.tagline": "",
	"nav.skip": "Skip to content",
	"nav.main": "Main",
	"nav.site": "Site",
	"nav.search": "Search",
	"nav.admin": "Admin",
	"footer.navigate": "Navigate",
	"footer.connect": "Connect",
	"footer.rss": "RSS feed",
	"footer.poweredBy": "Powered by",
	"footer.language": "Language",
	"theme.label": "Color theme",
	"theme.light": "Light",
	"theme.dark": "Dark",
	"theme.system": "System",
	"home.eyebrow": "Blog",
	"home.metaTitle": "Blog: software, hardware and things I build",
	"home.metaDescription": "Notes from a software engineer on what I build: Rust and home automation, sites on Cloudflare, and coding agents.",
	"home.emptyTitle": "No posts yet",
	"home.emptyText": "Create your first post in the admin panel.",
	"home.emptyAction": "Create a post",
	"home.latest": "Latest posts",
	"home.viewAll": "View all",
	"home.viewAllSuffix": " posts",
	"posts.title": "All Posts",
	"posts.description": "Browse all blog posts",
	"posts.eyebrow": "Archive",
	"posts.lead": "Every post, newest first.",
	"posts.noMore": "No more posts",
	"posts.endOfArchive": "You have reached the end of the archive.",
	"posts.emptyText": "Published posts will show up here.",
	"posts.all": "All posts",
	"posts.browseAll": "Browse all posts",
	"pagination.label": "Pagination",
	"pagination.first": "First page",
	"pagination.next": "Next page",
	"post.untitled": "Untitled",
	"post.tags": "Tags",
	"post.readArticle": "Read article",
	"post.minRead": "{n} min read",
	"post.min": "{n} min",
	"post.author": "Author",
	"post.authors": "Authors",
	"post.published": "Published",
	"post.readingTime": "Reading time",
	"post.discussion": "Discussion",
	"post.onThisPage": "On this page",
	"post.more": "More from the blog",
	"post.continue": "Continue reading",
	"post.untranslated": "This post is not available in English yet. You are reading the original version.",
	"byline.and": " and ",
	"byline.andMore": "and {names}",
	"term.category": "Category",
	"term.tag": "Tag",
	"term.categoryTitle": "{label} posts",
	"term.categoryDescription": "All posts in {label}",
	"term.categoryLead": "Posts filed under {label}, newest first.",
	"term.categoryEmpty": "No posts have been filed under {label} so far.",
	"term.tagTitle": "Posts tagged “{label}”",
	"term.tagDescription": "All posts tagged with {label}",
	"term.tagLead": "Posts tagged {label}, newest first.",
	"term.tagEmpty": "No posts have been tagged {label} so far.",
	"term.nothing": "Nothing here yet",
	"term.pastLast": "This page is past the last post.",
	"term.backToFirst": "Back to the first page",
	"search.title": "Search",
	"search.titleQuery": "Search: {query}",
	"search.description": "Search blog posts",
	"search.heading": "What are you looking for?",
	"search.posts": "Posts",
	"search.label": "Search posts",
	"search.submit": "Search",
	"search.hint": "Searches post titles and full text. Not sure where to start?",
	"search.unavailable": "Search isn't available right now",
	"search.tryLater": "Please try again later.",
	"search.top": "Top {n} results",
	"search.one": "{n} result",
	"search.many": "{n} results",
	"search.for": "for “{query}”",
	"search.none": "No results for “{query}”",
	"search.noneText":
		"Check the spelling, try fewer or different words, or browse every post instead.",
	"notFound.title": "Page not found",
	"notFound.code": "Error 404",
	"notFound.text": "The page you’re looking for doesn’t exist or may have moved.",
	"notFound.home": "Go home",
	"notFound.browse": "Browse posts",
	"notFound.search": "Or search posts",
	"rss.title": "{site} RSS Feed",
};

export type MessageKey = keyof typeof en;

const fr: Record<MessageKey, string> = {
	"site.tagline": "Notes sur le logiciel, le matériel et ce que je construis.",
	"nav.skip": "Aller au contenu",
	"nav.main": "Principale",
	"nav.site": "Site",
	"nav.search": "Rechercher",
	"nav.admin": "Admin",
	"footer.navigate": "Navigation",
	"footer.connect": "Suivre",
	"footer.rss": "Flux RSS",
	"footer.poweredBy": "Propulsé par",
	"footer.language": "Langue",
	"theme.label": "Thème de couleur",
	"theme.light": "Clair",
	"theme.dark": "Sombre",
	"theme.system": "Système",
	"home.eyebrow": "Blog",
	"home.metaTitle": "Blog : logiciel, matériel et ce que je construis",
	"home.metaDescription": "Les notes d’un ingénieur logiciel sur ce que je construis : Rust et domotique, sites sur Cloudflare, et agents de code.",
	"home.emptyTitle": "Aucun article pour l’instant",
	"home.emptyText": "Créez votre premier article dans l’interface d’administration.",
	"home.emptyAction": "Créer un article",
	"home.latest": "Derniers articles",
	"home.viewAll": "Tout voir",
	"home.viewAllSuffix": " les articles",
	"posts.title": "Tous les articles",
	"posts.description": "Parcourir tous les articles du blog",
	"posts.eyebrow": "Archives",
	"posts.lead": "Tous les articles, du plus récent au plus ancien.",
	"posts.noMore": "Plus d’articles",
	"posts.endOfArchive": "Vous avez atteint la fin des archives.",
	"posts.emptyText": "Les articles publiés apparaîtront ici.",
	"posts.all": "Tous les articles",
	"posts.browseAll": "Parcourir tous les articles",
	"pagination.label": "Pagination",
	"pagination.first": "Première page",
	"pagination.next": "Page suivante",
	"post.untitled": "Sans titre",
	"post.tags": "Étiquettes",
	"post.readArticle": "Lire l’article",
	"post.minRead": "{n} min de lecture",
	"post.min": "{n} min",
	"post.author": "Auteur",
	"post.authors": "Auteurs",
	"post.published": "Publié le",
	"post.readingTime": "Temps de lecture",
	"post.discussion": "Discussion",
	"post.onThisPage": "Sur cette page",
	"post.more": "Plus d’articles du blog",
	"post.continue": "Continuer la lecture",
	"post.untranslated":
		"Cet article n’est pas encore disponible en français. Vous lisez la version originale.",
	"byline.and": " et ",
	"byline.andMore": "et {names}",
	"term.category": "Catégorie",
	"term.tag": "Étiquette",
	"term.categoryTitle": "Articles : {label}",
	"term.categoryDescription": "Tous les articles de la catégorie {label}",
	"term.categoryLead": "Articles classés dans {label}, du plus récent au plus ancien.",
	"term.categoryEmpty": "Aucun article n’a encore été classé dans {label}.",
	"term.tagTitle": "Articles étiquetés « {label} »",
	"term.tagDescription": "Tous les articles étiquetés {label}",
	"term.tagLead": "Articles étiquetés {label}, du plus récent au plus ancien.",
	"term.tagEmpty": "Aucun article n’a encore l’étiquette {label}.",
	"term.nothing": "Rien ici pour l’instant",
	"term.pastLast": "Cette page se trouve après le dernier article.",
	"term.backToFirst": "Retour à la première page",
	"search.title": "Recherche",
	"search.titleQuery": "Recherche : {query}",
	"search.description": "Rechercher dans les articles du blog",
	"search.heading": "Que cherchez-vous ?",
	"search.posts": "Articles",
	"search.label": "Rechercher dans les articles",
	"search.submit": "Rechercher",
	"search.hint":
		"La recherche porte sur les titres et le texte des articles. Vous ne savez pas par où commencer ?",
	"search.unavailable": "La recherche est indisponible pour le moment",
	"search.tryLater": "Réessayez plus tard.",
	"search.top": "{n} premiers résultats",
	"search.one": "{n} résultat",
	"search.many": "{n} résultats",
	"search.for": "pour « {query} »",
	"search.none": "Aucun résultat pour « {query} »",
	"search.noneText":
		"Vérifiez l’orthographe, essayez d’autres mots ou moins de mots, ou parcourez tous les articles.",
	"notFound.title": "Page introuvable",
	"notFound.code": "Erreur 404",
	"notFound.text": "La page que vous cherchez n’existe pas ou a été déplacée.",
	"notFound.home": "Retour à l’accueil",
	"notFound.browse": "Parcourir les articles",
	"notFound.search": "Ou rechercher un article",
	"rss.title": "Flux RSS de {site}",
};

const ja: Record<MessageKey, string> = {
	"site.tagline": "ソフトウェア、ハードウェア、そして自分で作ったものについてのノート。",
	"nav.skip": "本文へスキップ",
	"nav.main": "メイン",
	"nav.site": "サイト",
	"nav.search": "検索",
	"nav.admin": "管理画面",
	"footer.navigate": "ナビゲーション",
	"footer.connect": "フォロー",
	"footer.rss": "RSSフィード",
	"footer.poweredBy": "Powered by",
	"footer.language": "言語",
	"theme.label": "カラーテーマ",
	"theme.light": "ライト",
	"theme.dark": "ダーク",
	"theme.system": "システム",
	"home.eyebrow": "ブログ",
	"home.metaTitle": "ブログ：ソフトウェア、ハードウェア、自分で作ったもの",
	"home.metaDescription": "ソフトウェアエンジニアが自分で作ったものについて書くノート。Rustとホームオートメーション、Cloudflareで動くサイト、そしてコーディングエージェント。",
	"home.emptyTitle": "まだ記事がありません",
	"home.emptyText": "管理画面から最初の記事を作成してください。",
	"home.emptyAction": "記事を作成",
	"home.latest": "最新の記事",
	"home.viewAll": "すべて見る",
	"home.viewAllSuffix": "",
	"posts.title": "すべての記事",
	"posts.description": "ブログの記事一覧",
	"posts.eyebrow": "アーカイブ",
	"posts.lead": "すべての記事を新しい順に掲載しています。",
	"posts.noMore": "これ以上記事はありません",
	"posts.endOfArchive": "アーカイブの最後まで到達しました。",
	"posts.emptyText": "公開された記事がここに表示されます。",
	"posts.all": "すべての記事",
	"posts.browseAll": "すべての記事を見る",
	"pagination.label": "ページ送り",
	"pagination.first": "最初のページ",
	"pagination.next": "次のページ",
	"post.untitled": "無題",
	"post.tags": "タグ",
	"post.readArticle": "記事を読む",
	"post.minRead": "読了時間 {n}分",
	"post.min": "{n}分",
	"post.author": "著者",
	"post.authors": "著者",
	"post.published": "公開日",
	"post.readingTime": "読了時間",
	"post.discussion": "コメント",
	"post.onThisPage": "このページの内容",
	"post.more": "ブログのその他の記事",
	"post.continue": "続けて読む",
	"post.untranslated": "この記事はまだ日本語に翻訳されていません。原文を表示しています。",
	"byline.and": "、",
	"byline.andMore": "、{names}",
	"term.category": "カテゴリー",
	"term.tag": "タグ",
	"term.categoryTitle": "{label}の記事",
	"term.categoryDescription": "カテゴリー「{label}」の記事一覧",
	"term.categoryLead": "「{label}」に分類された記事を新しい順に掲載しています。",
	"term.categoryEmpty": "「{label}」に分類された記事はまだありません。",
	"term.tagTitle": "タグ「{label}」の記事",
	"term.tagDescription": "タグ「{label}」が付いた記事一覧",
	"term.tagLead": "タグ「{label}」が付いた記事を新しい順に掲載しています。",
	"term.tagEmpty": "タグ「{label}」が付いた記事はまだありません。",
	"term.nothing": "まだ何もありません",
	"term.pastLast": "このページは最後の記事より後ろです。",
	"term.backToFirst": "最初のページに戻る",
	"search.title": "検索",
	"search.titleQuery": "検索: {query}",
	"search.description": "ブログ記事を検索",
	"search.heading": "何をお探しですか？",
	"search.posts": "記事",
	"search.label": "記事を検索",
	"search.submit": "検索",
	"search.hint": "記事のタイトルと本文を検索します。どこから始めればよいかわからない場合は、",
	"search.unavailable": "現在、検索をご利用いただけません",
	"search.tryLater": "しばらくしてからもう一度お試しください。",
	"search.top": "上位{n}件",
	"search.one": "{n}件",
	"search.many": "{n}件",
	"search.for": "「{query}」の検索結果",
	"search.none": "「{query}」に一致する記事はありません",
	"search.noneText": "入力内容を確認するか、別のキーワードを試すか、すべての記事をご覧ください。",
	"notFound.title": "ページが見つかりません",
	"notFound.code": "エラー 404",
	"notFound.text": "お探しのページは存在しないか、移動した可能性があります。",
	"notFound.home": "ホームへ戻る",
	"notFound.browse": "記事を見る",
	"notFound.search": "または記事を検索",
	"rss.title": "{site}のRSSフィード",
};

const messages: Record<Locale, Record<MessageKey, string>> = { en, fr, ja };

const PLACEHOLDER = /\{(\w+)\}/g;

export type Translate = (key: MessageKey, vars?: Record<string, string | number>) => string;

/** Returns the lookup function for one locale. Unknown placeholders are left as is. */
export function useTranslations(locale: Locale): Translate {
	const table = messages[locale];
	return (key, vars) => {
		const message = table[key] ?? en[key];
		if (!vars) return message;
		return message.replace(PLACEHOLDER, (match, name: string) =>
			name in vars ? String(vars[name]) : match,
		);
	};
}

/**
 * Site settings hold one tagline, written in the default language. Other
 * locales use the translation from this file when there is one.
 */
export function localizedTagline(locale: Locale, tagline: string): string {
	return messages[locale]["site.tagline"] || tagline;
}
