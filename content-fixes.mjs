import { projectTextMappings } from './project-content.mjs';

const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
const normalize = text => text.replace(/<[^>]*>/g, '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
  try { return code.startsWith('#x') ? String.fromCodePoint(parseInt(code.slice(2),16)) : code.startsWith('#') ? String.fromCodePoint(Number(code.slice(1))) : entities[code] ?? entity; } catch { return entity; }
}).replace(/\s+/g,' ').trim();

// Snapshots split animated headings and descriptions into many spans. Match the
// actual text instead of trying to replace a substring across those tags.
function replaceText(body, replacement) {
  const wordReveal = body.match(/<span style="(display:inline-block;margin-right:0\.25em;[^"]+)"[^>]*>/);
  if (wordReveal) return replacement.split(' ').map(word=>`<span style="${wordReveal[1]}">${escapeHtml(word)}</span>`).join(' ');
  const animation = body.match(/<span style="(display:inline-block;opacity:[^"]+)"[^>]*>/);
  if (animation) {
    const style = animation[1];
    if (body.includes('white-space:nowrap')) {
      return replacement.split(' ').map(word => `<span style="white-space:nowrap">${Array.from(word).map(char => `<span style="${style}">${escapeHtml(char)}</span>`).join('')}</span>`).join(' ');
    }
    return replacement.split(' ').map(word => `<span style="${style}">${escapeHtml(word)}</span>`).join(' ');
  }
  return escapeHtml(replacement);
}

export function repairSnapshot(html, config, route) {
  const overrides = { ...projectTextMappings(config.projects), ...config.contentOverrides };
  const lookup = new Map(Object.entries(overrides).map(([key, value]) => [normalize(key), value]));
  // The generated template uses these differently punctuated labels on some pages.
  lookup.set('We combines years of web design and branding expertise to craft meaningful, story-driven experiences.', 'I study computer science at JNU and build full-stack software and AI applications.');
  if (route === '') {
    lookup.set('4.9', '2★');
    lookup.set('/5', '');
    lookup.set('Monthly', 'Profiles');
    lookup.set('Annual', 'Profiles');
    lookup.set('$', '');
    lookup.set('/mo', '');
  }
  const project = route.startsWith('/works/') && config.projects[route.slice('/works/'.length)];
  let projectTitle = false, projectDescription = false, paragraphIndex = 0;
  html = html.replace(/(<(h[1-4]|p)\b[^>]*>)([\s\S]*?)(<\/\2>)/g, (original, open, tag, body, close) => {
    if (/<(?:a|button|img|svg)\b/i.test(body)) return original;
    const current = normalize(body);
    let value = lookup.get(current);
    if (tag === 'h2' && current.replace(/\s+/g,'') === 'Wecombinesyearsofwebdesignandbrandingexpertisetocraftmeaningful,story-drivenexperiences.') {
      value = 'I study computer science at JNU and build full-stack software and AI applications.';
    }
    // Each project snapshot has the same stable heading, animated lead paragraph
    // and three case-study text slots; populate from the selected project record.
    if (project && tag === 'h1' && open.includes('framer-styles-preset-17mjxdb')) {
      value = project.name; projectTitle = true;
    } else if (project && projectTitle && !projectDescription && tag === 'p' && open.includes('framer-styles-preset-9ooz4b')) {
      value = project.description; projectDescription = true;
    } else if (project && tag === 'p' && open.includes('framer-styles-preset-1pmc456') && paragraphIndex < 3) {
      value = project[['challenge','solution','result'][paragraphIndex++]];
    }
    return typeof value === 'string' && value !== current ? open + replaceText(body,value) + close : original;
  });
  if (route === '') {
    // Match each existing achievement label to its own existing profile claim.
    const counters = {
      'CodeChef problems solved': ['500','+'],
      'Hacktoberfest pull requests merged': ['6','+'],
      'Graph theory problems solved': ['17','']
    };
    html = html.replace(/<span>\d+<\/span>(<span style="[^"]*">)[+%M](<\/span><\/div><!--\/\$--><\/div><div class="framer-ehp100"[^>]*><p[^>]*>)([^<]+)(<\/p>)/g, (match, suffixOpen, tail, label, end) => {
      const counter = counters[label];
      return counter ? `<span>${counter[0]}</span>${suffixOpen}${counter[1]}${tail}${label}${end}` : match;
    });
    // The profile cards are not paid plans. Keep the list and CTA, not the old
    // price numbers or billing toggle. The stylesheet also covers hydrated UI.
    html = html.replace(/<number-flow-react\b[^>]*aria-label="(?:5999|8999|4999|7999)"[^>]*>[\s\S]*?<\/number-flow-react>/g,'');
    // The two cards have the same button component in each responsive variant.
    let index = 0;
    html = html.replace(/<a\b[^>]*class="framer-1cn8ypy framer-rgb9mn"[^>]*>/g, tag => {
      if (!tag.includes(config.booking)) return tag;
      const link = [config.social.x, config.social.behance][index++ % 2];
      return tag.replace(/href="[^"]*"/, `href="${escapeHtml(link)}"`);
    });
  }
  return html;
}
