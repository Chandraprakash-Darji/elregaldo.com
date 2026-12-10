// Sends every sitemap URL to IndexNow, which shares them with Bing, Yandex, Seznam and Naver.
// shortcut: submits every URL on each deploy; send only changed URLs if the list grows past ~10k.
const site = 'https://www.elregaldo.com';
const key = '58a8798a8b60b3e3fbb6fab3a3b71af2'; // gitleaks:allow, public by design: served at /<key>.txt

// Follows a sitemap index one level down to the page sitemaps.
const locs = async (url) =>
  [...(await (await fetch(url)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => m[1],
  );
const urlList = [];
for (const loc of await locs(`${site}/sitemap-index.xml`))
  urlList.push(...(loc.endsWith('.xml') ? await locs(loc) : [loc]));
if (urlList.length === 0) throw new Error('sitemap has no <loc> entries');

const res = await fetch('https://api.indexnow.org/indexnow', {
  body: JSON.stringify({
    host: new URL(site).host,
    key,
    keyLocation: `${site}/${key}.txt`,
    urlList,
  }),
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  method: 'POST',
});
console.log(`IndexNow: ${urlList.length} URLs -> HTTP ${res.status}`);
if (!res.ok && res.status !== 202) throw new Error(await res.text());
