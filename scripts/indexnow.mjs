import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export async function notifyIndexNow(config, changed, fetcher = fetch) {
  const base = new URL(config.seo.siteUrl);
  const key = config.seo.indexNowKey;
  if (base.protocol !== 'https:' || !/^[a-f0-9]{32}$/.test(key)) throw new Error('Invalid IndexNow configuration');
  if (!changed.length) throw new Error('Specify public URLs actually changed, added, or removed in the deployment.');
  const urlList = [...new Set(changed.map(item => {
    const url = new URL(item, base);
    if (url.origin !== base.origin || url.hash || url.search || /^\/(?:api|private|runtime|assets)(?:\/|$)/.test(url.pathname)) throw new Error(`Not a public URL on ${base.host}: ${item}`);
    return url.href;
  }))];
  if (urlList.length > 10000) throw new Error('Too many URLs');
  const keyLocation = new URL(`/${key}.txt`, base).href;
  const verification = await fetcher(keyLocation, {redirect:'error',signal:AbortSignal.timeout(10000)});
  if (!verification.ok || (await verification.text()).trim() !== key) throw new Error('Key file does not match on the deployed website. Deploy and verify first.');
  const response = await fetcher('https://api.indexnow.org/indexnow', {method:'POST',headers:{'Content-Type':'application/json; charset=utf-8'},body:JSON.stringify({host:base.hostname,key,keyLocation,urlList}),signal:AbortSignal.timeout(15000)});
  if (![200,202].includes(response.status)) throw new Error(`IndexNow returned HTTP ${response.status}`);
  return {httpStatus:response.status,submitted:urlList.length};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const config = JSON.parse(await readFile(new URL('../portfolio.json',import.meta.url),'utf8'));
    const result = await notifyIndexNow(config, process.argv.slice(2));
    console.log(`IndexNow returned HTTP ${result.httpStatus} for ${result.submitted} changed URLs. This is not confirmation of indexing.`);
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
