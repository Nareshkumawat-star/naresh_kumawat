import { readFile } from 'node:fs/promises';

const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

export async function profile(route) {
  const [layout, home, data] = await Promise.all(
    ['index.html','pages/profile.html','portfolio.json'].map(file => readFile(file,'utf8'))
  );
  const config = JSON.parse(data);
  const fields = {...config, ...config.social, title:config.studio};
  const links = Object.entries(config.social).map(([name,url]) =>
    '<a href="'+escape(url)+'">'+escape(name)+' ↗</a>').join('');
  const entries = Object.entries(config.projects);
  const projects = entries.map(([slug,p],i) =>
    '<article><aside>0'+(i+1)+' / '+escape(p.stack)+'</aside><div><h3><a href="/works/'+slug+'">'+escape(p.name)+' ↗</a></h3><p>'+escape(p.summary)+'</p></div></article>').join('');
  let content = home;
  if (route.startsWith('/works/')) {
    const entry = entries.find(([slug]) => route === '/works/'+slug);
    if (!entry) return null;
    Object.assign(fields,entry[1],{title:entry[1].name+' · '+config.studio});
    content = '<section class="detail"><small>{{stack}}</small><h2>{{name}}<span>.</span></h2><p>{{summary}}</p><p>{{details}}</p><a class="button" href="{{website}}">View on GitHub ↗</a> &nbsp; <a href="/#projects">All projects</a></section>';
  }
  return layout.replace('{{content}}',content).replace('{{links}}',links).replace('{{projects}}',projects)
    .replace(/{{(\w+)}}/g,(_,key)=>escape(fields[key]));
}
