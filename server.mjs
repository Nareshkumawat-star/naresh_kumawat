import { personalize } from './personalize.mjs';
import { repairSnapshot } from './content-fixes.mjs';
import { applySeo } from './seo.mjs';
import http from 'node:http';
import nodemailer from 'nodemailer';
import { readFile, appendFile, mkdir, stat } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { projectTextMappings } from './project-content.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const rootDir = [
  here,
  path.resolve(here, '..'),
  process.cwd(),
  process.env.LAMBDA_TASK_ROOT
].filter(Boolean).find(dir => existsSync(path.join(dir, 'portfolio.json'))) || here;
const fromRoot = file => path.join(rootDir, file);
let mediaPromise, configPromise, manifestPromise;
const getMedia = () => (mediaPromise ??= readFile(fromRoot('assets/portfolio-media.json'), 'utf8').then(JSON.parse));
const getConfig = () => {
  if (process.env.VERCEL) return (configPromise ??= readFile(fromRoot('portfolio.json'), 'utf8').then(JSON.parse));
  return readFile(fromRoot('portfolio.json'), 'utf8').then(JSON.parse);
};
const getManifest = () => {
  if (process.env.VERCEL) return (manifestPromise ??= readFile(fromRoot('assets/manifest.json'), 'utf8').then(JSON.parse).catch(() => ({})));
  return readFile(fromRoot('assets/manifest.json'), 'utf8').then(JSON.parse).catch(() => ({}));
};
const matcherCache = new WeakMap();
const renderCache = new Map();
const staticCache = new Map();

function getMatcher(config, manifest, module) {
  let pair = matcherCache.get(config);
  if (!pair) {
    pair = { html: null, module: null };
    matcherCache.set(config, pair);
  }
  const slot = module ? 'module' : 'html';
  if (pair[slot]) return pair[slot];

  const p = config;
  const mappings = {
    'hello@nakula.com':p.email, '+12345678':p.phone, '+12 345678':p.phoneLabel,
    'Available for project':p.availability, 'EARLY FEB 2025':p.availableFrom,
    'Beyond Visuals.':p.headline[0], 'Built with Vision.':p.headline[1],
    'We build brands, websites, and digital experiences':p.introduction[0],
    'with intention, clarity, and care.':p.introduction[1],
    'with intention, clarity and care.':p.introduction[1], 'Nakula':p.studio,
    'https://cal.com':p.booking, 'https://instagram.com':p.social.instagram,
    'https://www.linkedin.com/company/velox-themes/':p.social.linkedin,
    'https://x.com/VeloxThemes':p.social.x,'https://www.behance.net/veloxthemes':p.social.behance,
    'https://framerusercontent.com/images/CQA5T3Vhi3GK8vZJPeYCoOXi1k.png':p.wordmark,
    'https://framerusercontent.com/images/fByRJnifHpxJBPPalEfESi6BrE.png':p.lightWordmark,
    [templateHeroVideo]:p.heroVideo,
    '123 Market Street,':p.address[0], 'Suite 400':p.address[1], 'Los Angeles, CA 90001':p.address[2],
    'Monday - Friday':p.officeDays, '9:00 AM – 6:00 PM (GMT+7)':p.officeHours, '(GMT+7)':p.timeZoneLabel,
    ...projectTextMappings(p.projects), ...p.contentOverrides
  };
  const replacements = new Map(Object.entries(manifest));
  // Keep the same closed-eye frame while Framer loads and switches from Pause to Play.
  if (p.heroPoster) {
    if (module) {
      replacements.set('srcFile:`'+templateHeroVideo+'`', 'poster:`'+literal(p.heroPoster)+'`,srcFile:`'+literal(p.heroVideo)+'`');
    } else {
      replacements.set('<video src="'+templateHeroVideo+'"', '<video poster="'+xml(p.heroPoster)+'" src="'+xml(p.heroVideo)+'"');
    }
  }
  if (!module) {
    replacements.set('preload="none" muted playsinline', 'preload="auto" muted playsinline');
  } else {
    replacements.set('preload:L.current?`auto`:k&&!v?`metadata`:j!==`on-mount`&&!me?`none`:`metadata`', 'preload:`auto`');
  }
  replacements.set(runtimeBase,'/runtime/');
  for (const name of ['searchIndex-0qAMnupHeozD.json','searchIndex-H9w7vk1c7EBR.json']) {
    replacements.set(runtimeBase+name,'/assets/'+name);
  }
  replacements.set('https://unpkg.com/lenis@1.3.23/dist/lenis.css','/assets/lenis.css');
  for (const [key,value] of Object.entries(mappings)) {
    if (key && key !== value) replacements.set(module ? key : xml(key), module ? literal(value) : xml(value));
  }
  const pattern = new RegExp([...replacements.keys()].sort((a,b)=>b.length-a.length).map(escapeRegex).join('|'),'g');
  pair[slot] = { replacements, pattern };
  return pair[slot];
}
const runtimeBase = 'https://framerusercontent.com/sites/1hchhNnX2dT5MQl5SgwDTZ/';
const templateHeroVideo = 'https://framerusercontent.com/assets/Qc6dhglAiYjaI04EEF5RsqHBU.mp4';
const mime = { '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif', '.svg':'image/svg+xml', '.gif':'image/gif', '.mp4':'video/mp4', '.webm':'video/webm', '.woff2':'font/woff2', '.woff':'font/woff', '.css':'text/css', '.js':'text/javascript', '.json':'application/json' };
const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const xml = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const literal = value => JSON.stringify(value).slice(1,-1).replaceAll('`','\\`').replaceAll('${','\\${').replaceAll('<','\\u003c');

async function render(file, module, route = '') {
  const cacheKey = process.env.VERCEL ? `${file}\0${module ? 1 : 0}\0${route}` : null;
  if (cacheKey && renderCache.has(cacheKey)) return renderCache.get(cacheKey);
  const [raw, config, manifest] = await Promise.all([
    readFile(fromRoot(file), 'utf8'), getConfig(), getManifest()
  ]);
  const p = config;
  const { replacements, pattern } = getMatcher(config, manifest, module);
  let output = personalize(raw,p,module,file).replace(pattern, key => replacements.get(key));
  if (module && output.includes('/*PROJECT_TEXT*/{}')) {
    const metricKeys = ['43% lower bounce rate','2x longer time on product pages','1.8x increase in add-to-cart actions in the first month'];
    const metricOverrides = Object.fromEntries(metricKeys.filter(key => p.contentOverrides?.[key]).map(key => [key,p.contentOverrides[key]]));
    const projectText = JSON.stringify({...projectTextMappings(p.projects),...metricOverrides}).replaceAll('<','\\u003c');
    output = output.replace('/*PROJECT_TEXT*/{}', () => projectText);
  }
  if (module) output = output.replaceAll('location:`Asia/Jakarta`','location:`'+literal(p.timeZone)+'`');
  if (!module) output = output.replace(/<script[^>]*src="https:\/\/events\.framer\.com[^"]*"[^>]*><\/script>/g,'').replace('<head>','<head><script src="/forms.js"></script>');
  if (!module) {
    output = repairSnapshot(output, p, route);
    const heroHints = [
      p.heroPoster && (route === ''
        ? `<link rel="preload" as="image" href="${xml(p.heroPoster)}" fetchpriority="high">`
        : `<link rel="prefetch" as="image" href="${xml(p.heroPoster)}">`),
      p.heroVideo && `<link rel="prefetch" as="video" href="${xml(p.heroVideo)}" type="video/mp4">`
    ].filter(Boolean).join('');
    output = applySeo(output.replace("</head>", heroHints + '<link rel="stylesheet" href="/assets/layout.css?v=20261227-aeo"></head>'), route, p);
  }
  if (cacheKey) renderCache.set(cacheKey, output);
  return output;
}

const DEFAULT_CONTACT_EMAIL = 'nareshkmt112006@gmail.com';
let mailTransporter;
function getTransporter() {
  const user = process.env.GMAIL_USER || process.env.SMTP_USER || DEFAULT_CONTACT_EMAIL;
  const pass = process.env.GMAIL_APP_PASSWORD || process.env.SMTP_PASS;
  if (!pass) return null;
  if (!mailTransporter) {
    if (process.env.SMTP_HOST) {
      mailTransporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 465),
        secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : Number(process.env.SMTP_PORT || 465) === 465,
        auth: { user, pass }
      });
    } else {
      mailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user, pass }
      });
    }
  }
  return { transporter: mailTransporter, user };
}

async function sendFormEmail(data, time) {
  const config = getTransporter();
  if (!config) {
    console.warn('Form email skipped: set GMAIL_APP_PASSWORD (or SMTP_PASS) to send emails via Nodemailer.');
    return false;
  }
  const to = process.env.CONTACT_EMAIL || DEFAULT_CONTACT_EMAIL;
  const entries = Object.entries(data.fields).filter(([, v]) => v.trim().length > 0);
  const replyTo = Object.values(data.fields).find(v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  const senderName = data.fields.name || data.fields.Name || data.fields.fullName || '';
  const labels = {
    contact: senderName ? `New Contact Message from ${senderName}` : 'New Contact Message',
    waitlist: 'New Waitlist Signup',
    newsletter: 'New Newsletter Subscription'
  };
  const subject = `${labels[data.kind]} — Portfolio`;
  const text = [
    labels[data.kind],
    `Time: ${time}`,
    '',
    ...entries.map(([k, v]) => `${k}: ${v}`)
  ].join('\n');
  const html = [
    `<h2 style="margin:0 0 12px">${xml(labels[data.kind])}</h2>`,
    `<p style="color:#666;font-size:13px;margin:0 0 16px">${xml(time)}</p>`,
    '<table cellpadding="6" cellspacing="0" style="border-collapse:collapse;font-family:sans-serif;font-size:14px">',
    ...entries.map(([k, v]) => `<tr><td style="font-weight:bold;vertical-align:top;border-bottom:1px solid #eee">${xml(k)}</td><td style="white-space:pre-wrap;border-bottom:1px solid #eee">${xml(v)}</td></tr>`),
    '</table>'
  ].join('');
  await config.transporter.sendMail({
    from: `"Portfolio Contact" <${config.user}>`,
    to,
    replyTo,
    subject,
    text,
    html
  });
  return true;
}

async function saveForm(req,res) {
  let body = '';
  for await (const part of req) {
    body += part;
    if (Buffer.byteLength(body)>20000) {res.writeHead(413).end(); return;}
  }
  const data = JSON.parse(body);
  if (!['contact','newsletter','waitlist'].includes(data.kind) || typeof data.fields !== 'object' || !data.fields || !Object.values(data.fields).every(v=>typeof v==='string') || !Object.values(data.fields).some(v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))) {
    res.writeHead(400).end(); return;
  }
  const time = new Date().toISOString();
  const dir = process.env.VERCEL ? '/tmp' : fromRoot('private');
  await mkdir(dir,{recursive:true});
  await appendFile(path.join(dir,'submissions.jsonl'), JSON.stringify({time,...data})+'\n');
  await sendFormEmail(data, time);
  res.writeHead(204).end();
}

export default async function handler(req,res){
  try {
    const parsedUrl = new URL(req.url,'http://localhost');
    let route = decodeURIComponent(parsedUrl.searchParams.get('__path') || parsedUrl.pathname).replace(/\/$/,'');
    if (route === '/api/index') route = '';
    if (route.includes('..') || route.includes('\\')) {res.writeHead(400).end(); return;}
    if (req.method==='POST' && route==='/api/forms') {await saveForm(req,res); return;}
    if (!['GET','HEAD'].includes(req.method)) {res.writeHead(405).end(); return;}
    // Serve only the configured public verification key, never arbitrary root files.
    if (/^\/[a-f0-9]{32}\.txt$/.test(route)) {
      const config = await getConfig();
      if (route === `/${config.seo?.indexNowKey}.txt`) {
        const body = await readFile(fromRoot(route.slice(1)), 'utf8');
        res.writeHead(200, {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=3600'});
        res.end(req.method === 'HEAD' ? undefined : body);
        return;
      }
    }
    if (route === '/sitemap.xml' || route === '/robots.txt' || route === '/google79d252cc0823198e.html') {
      const body = process.env.VERCEL && staticCache.has(route)
        ? staticCache.get(route)
        : await readFile(fromRoot(route.slice(1)), 'utf8');
      if (process.env.VERCEL && !staticCache.has(route)) staticCache.set(route, body);
      const contentType = route.endsWith('.xml')
        ? 'application/xml; charset=utf-8'
        : route.endsWith('.html')
          ? 'text/html; charset=utf-8'
          : 'text/plain; charset=utf-8';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=3600'
      });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }
    if (route === '/favicon.ico') {
      const icon = process.env.VERCEL && staticCache.has(route)
        ? staticCache.get(route)
        : await readFile(fromRoot('assets/naresh-dark.svg'));
      if (process.env.VERCEL && !staticCache.has(route)) staticCache.set(route, icon);
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' });
      res.end(req.method === 'HEAD' ? undefined : icon);
      return;
    }
    if (route.startsWith('/assets/') || route==='/forms.js') {
      const media = await getMedia();
      const file = (media[route] ?? route).slice(1);
      const filePath = fromRoot(file);
      const info = await stat(filePath);
      if (!info.isFile()) {res.writeHead(404).end(); return;}
      const ranges = new URL(req.url,'http://localhost').searchParams.get('range');
      if (file.startsWith('assets/cms/') && ranges !== null) {
        const bytes = await readFile(filePath);
        const parts = [];
        let total = 0;
        for (const range of ranges.split(',')) {
          const match = /^(\d+)-(\d+)$/.exec(range);
          if (!match) {res.writeHead(416).end(); return;}
          const start = Number(match[1]), end = Number(match[2]);
          total += end-start+1;
          if (start>end || end>=bytes.length || total>bytes.length) {res.writeHead(416).end(); return;}
          parts.push(bytes.subarray(start,end+1));
        }
        res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':total});
        res.end(req.method==='HEAD' ? undefined : Buffer.concat(parts));
        return;
      }
      const isMutableAsset = file === 'assets/layout.css' || file === 'forms.js';
      const cacheControl = isMutableAsset ? 'public, max-age=3600, stale-while-revalidate=86400' : 'public, max-age=604800, stale-while-revalidate=86400';
      const headers = {'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':cacheControl};
      let start = 0;
      let end = info.size - 1;
      if (req.headers.range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if (!match || (!match[1] && !match[2])) {res.writeHead(416).end(); return;}
        start = match[1] ? Number(match[1]) : Math.max(0,info.size-Number(match[2]));
        end = match[1] && match[2] ? Math.min(Number(match[2]),end) : end;
        if (start>end) {res.writeHead(416,{'Content-Range':'bytes */'+info.size}).end(); return;}
        headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+info.size;
      }
      res.writeHead(req.headers.range ? 206 : 200,{...headers,'Content-Length':end-start+1});
      if (req.method==='HEAD' || !info.size) res.end(); else createReadStream(filePath,{start,end}).pipe(res);
      return;
    }
    if (route === '/blog' || route.startsWith('/blog/')) {res.writeHead(302,{Location:'/'}).end(); return;}
    const module = /^\/runtime\/[\w.-]+\.mjs$/.test(route);
    const file = module ? route.slice(1) : route ? 'pages'+route+'.html' : 'index.html';
    let status = route==='/404' ? 404 : 200;
    let content;
    try { content = await render(file,module,route); }
    catch(error) {
      if(error.code!=='ENOENT') throw error;
      status=404; content = module ? '' : await render('pages/404.html',false,'/404');
    }
    const headers = {'Content-Type':module?'text/javascript; charset=utf-8':'text/html; charset=utf-8'};
    if (module) headers['Cache-Control'] = 'public, max-age=0, must-revalidate';
    res.writeHead(status, headers);
    res.end(req.method==='HEAD' ? undefined : content);
  } catch(error) {
    if (!res.headersSent) res.writeHead(error.code==='ENOENT'?404:error instanceof SyntaxError?400:500, {'Content-Type':'text/plain; charset=utf-8'});
    res.end(req.method === 'HEAD' ? undefined : (error.code === 'ENOENT' ? `Not found (${error.path || ''}) rootDir=${rootDir} cwd=${process.cwd()} here=${here}` : 'Server error'));
    console.error(error);
  }
}

if (!process.env.VERCEL && path.resolve(process.argv[1] || '') === fileURLToPath(import.meta.url)) {
  http.createServer(handler).listen(Number(process.env.PORT || 4173),'127.0.0.1',()=>console.log('Portfolio ready on http://localhost:'+(process.env.PORT || 4173)));
}




