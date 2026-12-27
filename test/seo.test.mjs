import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import handler from '../server.mjs';
import { notifyIndexNow } from '../scripts/indexnow.mjs';
const config = JSON.parse(await readFile(new URL('../portfolio.json', import.meta.url), 'utf8'));
async function request(url, method = 'GET') {
  let status, headers, body='';
  await handler({url,method,headers:{}},{writeHead(code,h){status=code;headers=h;return this;},end(value){body=value?.toString()??'';}});
  return {status,headers,body};
}
const text = html => html.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>').replace(/\s+/g,' ').trim();
const elements = (html,tag) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`,'g'))].map(m=>text(m[1]));
const graph = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
for (const [slug,project] of Object.entries(config.projects)) {
  test(`SSR project ${slug} is consistent with metadata and source`,async()=>{
    const route='/works/'+slug, {status,body}=await request(route);
    assert.equal(status,200);assert.equal(elements(body,'h1')[0],project.name);
    const ps=elements(body,'p');
    for(const field of ['description','challenge','solution','result']) assert.ok(ps.includes(project[field]),`${field} missing`);
    assert.equal(graph(body).find(x=>x['@id']===`https://naresh-kumawat.runs-on.dev${route}#work`).name,project.name);
    assert.ok(body.includes(`<link rel="canonical" href="https://naresh-kumawat.runs-on.dev${route}">`));
    assert.ok(!ps.some(p=>/43% lower bounce rate|1\.8x increase in add-to-cart|2x longer time on product pages/.test(p)));
  });
}
test('Homepage has accurate content and one identity graph',async()=>{
  const {status,body}=await request('/'); assert.equal(status,200);
  const content=['h1','h2','h3','p'].flatMap(tag=>elements(body,tag)).join(' ');
  for(const bad of ['300+ Reviews on Clutch','With a decade of expertise','We combines years of web design','Wecombinesyearsofwebdesign','PRICING']) assert.ok(!content.includes(bad),bad);
  assert.ok(content.includes('CODING PROFILES'));
  assert.ok(content.includes('I study computer science at JNU and build full-stack software and AI applications.'));
  assert.ok(body.includes('/assets/layout.css?v=20261227-aeo'));
  const person=graph(body).filter(x=>x['@type']==='Person');assert.equal(person.length,1);assert.ok(person[0].sameAs.includes(config.social.instagram));assert.equal(person[0].affiliation.name,'Jawaharlal Nehru University (JNU)');assert.ok(!person[0].alumniOf);
  assert.ok(!body.includes('aria-label="5999"'));assert.ok(!body.includes('aria-label="8999"'));
  assert.equal(graph(body).find(x=>x['@type']==='FAQPage').mainEntity.length,5);
});
test('Public verification files and crawl controls',async()=>{
  const key=config.seo.indexNowKey;
  for(const [route,pattern] of [['/robots.txt',/OAI-SearchBot/],['/sitemap.xml',/\/works\/arjuna/],['/google79d252cc0823198e.html',/google-site-verification/],[`/${key}.txt`,new RegExp(key)]]) {
    const r=await request(route);assert.equal(r.status,200);assert.match(r.body,pattern);
  }
  const verify=await request(`/${key}.txt`,'HEAD');assert.equal(verify.status,200);assert.equal(verify.body,'');
  assert.equal((await request('/00000000000000000000000000000000.txt')).status,404);
  const r=await request('/waitlist');assert.match(r.body,/<meta name="robots" content="noindex, nofollow">/);
});
test('IndexNow validates live key and only submits distinct changed URLs',async()=>{
  const calls=[];const fake=async(url,options)=>{calls.push([url,options]);return calls.length===1?{ok:true,text:async()=>config.seo.indexNowKey+'\n'}:{status:202};};
  const result=await notifyIndexNow(config,['/','/works/bima','/'],fake);assert.deepEqual(result,{httpStatus:202,submitted:2});
  const payload=JSON.parse(calls[1][1].body);assert.equal(payload.host,'naresh-kumawat.runs-on.dev');assert.deepEqual(payload.urlList,['https://naresh-kumawat.runs-on.dev/','https://naresh-kumawat.runs-on.dev/works/bima']);
  await assert.rejects(notifyIndexNow(config,['/private/data'],fake),/Not a public URL/);
  await assert.rejects(notifyIndexNow(config,['https://another.example/'],fake),/Not a public URL/);
  await assert.rejects(notifyIndexNow(config,[],fake),/Specify public URLs/);
  await assert.rejects(notifyIndexNow(config,['/'],async()=>({ok:true,text:async()=> 'wrong'})),/Key file does not match/);
});

test('Runtime CMS mapper receives current project text and replaces old metrics',async()=>{
  const {status,body}=await request('/runtime/qoQgtxqRF.DvWjVEZt.mjs');assert.equal(status,200);
  const prefix=body.slice(0,body.indexOf('import{'));
  const module=await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nexport { projectText, projectRichText };').toString('base64'));
  assert.equal(module.projectText('  Arjuna  '),'Hivemind AI');
  const rich=[0,'p',{},[5,'43% lower bounce rate']];
  assert.equal(JSON.parse(module.projectRichText(JSON.stringify(rich)))[3][1],'Embeddable JavaScript integration');
});
