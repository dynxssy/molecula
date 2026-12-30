const BUILD = "cc678c5c02b5";
const FILES = [
	"/molecula/app/",
	"/molecula/app/manifest.webmanifest",
	"/molecula/app/icon-180.png",
	"/molecula/app/icon-192.png",
	"/molecula/app/assets/InstallHint-Dkk12PKj.js",
	"/molecula/app/assets/PushPrompt-K8UwJDrK.js",
	"/molecula/app/assets/accept-CuI5FByd.wav",
	"/molecula/app/assets/app-main-DHSENwYi.js",
	"/molecula/app/assets/check-DBN_2c--.js",
	"/molecula/app/assets/client-Bmy3LoBm.js",
	"/molecula/app/assets/dial-DKEbBZWC.wav",
	"/molecula/app/assets/dist-js-Bj-NzawN.js",
	"/molecula/app/assets/dist-js-CY-YeQpG.js",
	"/molecula/app/assets/dist-js-UXS0s31Y.js",
	"/molecula/app/assets/end-DhixVWN7.wav",
	"/molecula/app/assets/gate.worklet-CWRimL0O.js",
	"/molecula/app/assets/i18n-D0-cQh7_.js",
	"/molecula/app/assets/index-v6fpVdAd.js",
	"/molecula/app/assets/mute-CFrH0sx_.wav",
	"/molecula/app/assets/pcm.worklet-CVpk4bb9.js",
	"/molecula/app/assets/profile-BYcGLw3I.js",
	"/molecula/app/assets/pwa-DGvd8EiQ.css",
	"/molecula/app/assets/ring-E7_JAm0u.wav",
	"/molecula/app/assets/rnnoise-lVVwgm0Y.wasm",
	"/molecula/app/assets/rnnoise_simd-BsE3sPy6.wasm",
	"/molecula/app/assets/styles-CD6ZeZNg.css",
	"/molecula/app/assets/styles-D_JO-Rj9.js",
	"/molecula/app/assets/unmute-BxVz0UDU.wav",
	"/molecula/app/assets/update-DM_8GZjU.js",
	"/molecula/app/assets/updater-DhJqQDje.js",
	"/molecula/app/assets/window-BpJQiAAv.js",
	"/molecula/app/assets/workletProcessor-CTUsFnsu.js"
];
const HOME = FILES[0];
const PREFIX = "molecula-";
const CACHE = PREFIX + BUILD;
self.addEventListener("install", (e) => {
	e.waitUntil((async () => {
		const cache = await caches.open(CACHE);
		await Promise.all(FILES.map(async (f) => {
			const old = f.startsWith(`${HOME}assets/`) && await caches.match(f);
			if (old) return cache.put(f, old);
			const r = await fetch(f, { cache: "reload" });
			if (!r.ok) throw new Error(`${f}: ${r.status}`);
			await cache.put(f, r);
		}));
	})());
});
self.addEventListener("activate", (e) => {
	e.waitUntil((async () => {
		for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
		await self.clients.claim();
	})());
});
self.addEventListener("message", (e) => {
	if (e.data === "take-over") self.skipWaiting();
});
self.addEventListener("fetch", (e) => {
	const url = new URL(e.request.url);
	if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(HOME)) return;
	const key = e.request.mode === "navigate" ? HOME : url.pathname;
	e.respondWith(caches.open(CACHE).then((c) => c.match(key)).then((hit) => hit || fetch(e.request)));
});
self.addEventListener("push", (e) => {
	let n = {};
	try {
		n = e.data.json().notification ?? {};
	} catch {}
	e.waitUntil(self.registration.showNotification(n.title || "Molecula", {
		body: n.body || "Incoming call",
		tag: n.tag,
		icon: `${HOME}icon-192.png`
	}));
});
self.addEventListener("notificationclick", (e) => {
	e.notification.close();
	e.waitUntil((async () => {
		const [open] = await self.clients.matchAll({
			type: "window",
			includeUncontrolled: true
		});
		return open ? open.focus() : self.clients.openWindow(HOME);
	})());
});
