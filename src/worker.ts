import {
	EmDashRoom,
	EmDashRoomSite,
	EmDashWorker,
	handleRoomUpgrade,
	PluginBridge,
} from "@emdash-cms/cloudflare/worker";

export { EmDashRoom, EmDashRoomSite, PluginBridge };

/**
 * Setup lock
 *
 * EmDash makes whoever finishes the setup wizard the site's first
 * administrator, and the wizard is open to every visitor until then. On a
 * public domain that is a race, so the Worker only lets a request reach the
 * wizard when it carries the SETUP_KEY secret:
 *
 *   https://blog.thibaultvieux.com/_emdash/admin/setup?setup_key=<SETUP_KEY>
 *
 * Opening that link stores the key in a cookie for the rest of the wizard.
 * Once an administrator exists EmDash refuses setup on its own, and the
 * secret can be deleted (`cf workers secrets delete SETUP_KEY --worker thibaultvieux-blog`). Without the
 * secret the wizard is closed to everyone, which is the safe default.
 *
 * `astro dev` skips the lock so local setup needs no key.
 */
const SETUP_PATHS = ["/_emdash/admin/setup", "/_emdash/api/setup"];
/** The admin app reads this before it knows whether setup is done. */
const SETUP_STATUS_PATH = "/_emdash/api/setup/status";
const SETUP_KEY_PARAM = "setup_key";
const SETUP_KEY_HEADER = "x-setup-key";
const SETUP_KEY_COOKIE = "__Host-setup-key";

function isSetupPath(pathname: string): boolean {
	if (pathname === SETUP_STATUS_PATH) return false;
	return SETUP_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function readCookie(request: Request, name: string): string | null {
	const header = request.headers.get("cookie");
	if (!header) return null;
	for (const part of header.split(";")) {
		const [key, ...value] = part.trim().split("=");
		if (key === name) return value.join("=");
	}
	return null;
}

/** Compares two strings without leaking, through timing, how much of them matches. */
async function sameSecret(given: string, expected: string): Promise<boolean> {
	const encoder = new TextEncoder();
	const [a, b] = await Promise.all([
		crypto.subtle.digest("SHA-256", encoder.encode(given)),
		crypto.subtle.digest("SHA-256", encoder.encode(expected)),
	]);
	// A Workers API that the DOM typings for SubtleCrypto don't list.
	const subtle = crypto.subtle as SubtleCrypto & {
		timingSafeEqual(a: ArrayBuffer, b: ArrayBuffer): boolean;
	};
	return subtle.timingSafeEqual(a, b);
}

const NOT_FOUND = () => new Response("Not found", { status: 404 });

export default class extends EmDashWorker {
	override async fetch(request: Request): Promise<Response> {
		// Co-editing rooms connect before anything else looks at the request.
		const upgrade = handleRoomUpgrade(request, this.env);
		if (upgrade) return upgrade;

		const url = new URL(request.url);
		if (!import.meta.env.DEV && isSetupPath(url.pathname)) {
			const expected = (this.env as { SETUP_KEY?: string }).SETUP_KEY;
			if (!expected) return NOT_FOUND();

			const fromQuery = url.searchParams.get(SETUP_KEY_PARAM);
			if (fromQuery !== null) {
				if (!(await sameSecret(fromQuery, expected))) return NOT_FOUND();
				// Move the key out of the address bar and into a cookie.
				url.searchParams.delete(SETUP_KEY_PARAM);
				return new Response(null, {
					status: 303,
					headers: {
						Location: url.pathname + url.search,
						"Set-Cookie": `${SETUP_KEY_COOKIE}=${encodeURIComponent(expected)}; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Strict`,
						"Cache-Control": "no-store",
						"Referrer-Policy": "no-referrer",
					},
				});
			}

			const cookie = readCookie(request, SETUP_KEY_COOKIE);
			const given =
				request.headers.get(SETUP_KEY_HEADER) ?? (cookie ? decodeURIComponent(cookie) : null);
			if (!given || !(await sameSecret(given, expected))) return NOT_FOUND();
		}

		return super.fetch(request);
	}
}
