const SITE_URL = 'https://naresh-kumawat.runs-on.dev';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/amber-eye.png`;
const DEFAULT_OG_ALT = 'Naresh Kumawat — Software & Full-Stack Developer Portfolio';

const escapeHtml = value =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

/**
 * Return route-specific SEO metadata for every public and utility route.
 */
function getPageMeta(route, config) {
  const baseUrl = (config.seo?.siteUrl || SITE_URL).replace(/\/$/, '');
  const slug = route.startsWith('/works/') ? route.slice('/works/'.length) : null;
  const project = slug ? config.projects?.[slug] : null;

  if (project) {
    return {
      title: `${project.name} — ${project.summary} | Naresh Kumawat`,
      description: `${project.name}: ${project.description} Built by Naresh Kumawat, B.Tech CSE student at JNU and Full-Stack Developer.`,
      canonical: `${baseUrl}${route}`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'article',
      ogImage: DEFAULT_OG_IMAGE,
      ogAlt: `${project.name} — Naresh Kumawat Portfolio`,
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'Works', item: `${baseUrl}/works` },
        { name: project.name, item: `${baseUrl}${route}` }
      ]
    };
  }

  const pages = {
    '': {
      title: 'Naresh Kumawat | Full Stack & Software Developer Portfolio | JNU',
      description:
        'Naresh Kumawat Portfolio — Software & Full Stack Developer, B.Tech CSE student at JNU New Delhi, Backend Developer at CosmoDeX, and Open Source Contributor.',
      canonical: `${baseUrl}/`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      profilePage: true,
      breadcrumbs: [{ name: 'Home', item: `${baseUrl}/` }]
    },
    '/about': {
      title: 'About Naresh Kumawat | JNU B.Tech CSE & Full-Stack Developer',
      description:
        'Learn about Naresh Kumawat — B.Tech CSE student at Jawaharlal Nehru University (JNU), Backend Developer at CosmoDeX, GSSoC open-source contributor, and competitive programmer.',
      canonical: `${baseUrl}/about`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'profile',
      profilePage: true,
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'About', item: `${baseUrl}/about` }
      ]
    },
    '/works': {
      title: 'Projects & Open Source | Naresh Kumawat Portfolio',
      description:
        'Explore software development, AI, and full-stack projects by Naresh Kumawat, including Hivemind AI, ContestPulse, SmartAssist, and GirlScript Summer of Code contributions.',
      canonical: `${baseUrl}/works`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'Works', item: `${baseUrl}/works` }
      ]
    },
    '/contact': {
      title: 'Contact Naresh Kumawat | Software & Full-Stack Developer',
      description:
        'Get in touch with Naresh Kumawat for software development, full-stack web applications, AI tooling, or open-source collaboration.',
      canonical: `${baseUrl}/contact`,
      robots: 'index, follow, max-image-preview:large',
      ogType: 'website',
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'Contact', item: `${baseUrl}/contact` }
      ]
    },
    '/legal/privacy-policy': {
      title: 'Privacy Policy | Naresh Kumawat Portfolio',
      description: 'Privacy policy for Naresh Kumawat’s developer portfolio website.',
      canonical: `${baseUrl}/legal/privacy-policy`,
      robots: 'index, follow',
      ogType: 'website',
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'Privacy Policy', item: `${baseUrl}/legal/privacy-policy` }
      ]
    },
    '/legal/terms-of-service': {
      title: 'Terms of Service | Naresh Kumawat Portfolio',
      description: 'Terms of service for Naresh Kumawat’s developer portfolio website.',
      canonical: `${baseUrl}/legal/terms-of-service`,
      robots: 'index, follow',
      ogType: 'website',
      breadcrumbs: [
        { name: 'Home', item: `${baseUrl}/` },
        { name: 'Terms of Service', item: `${baseUrl}/legal/terms-of-service` }
      ]
    },
    '/waitlist': {
      title: 'Waitlist | Naresh Kumawat Portfolio',
      description: 'Join the waitlist for updates on Naresh Kumawat’s upcoming software projects.',
      canonical: `${baseUrl}/waitlist`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      breadcrumbs: []
    },
    '/404': {
      title: 'Page Not Found | Naresh Kumawat Portfolio',
      description: 'The requested page could not be found on Naresh Kumawat’s developer portfolio.',
      canonical: `${baseUrl}/404`,
      robots: 'noindex, nofollow',
      ogType: 'website',
      breadcrumbs: []
    }
  };

  return {
    ogImage: DEFAULT_OG_IMAGE,
    ogAlt: DEFAULT_OG_ALT,
    ...(pages[route] || pages['/404'])
  };
}

/**
 * Build Schema.org JSON-LD graph for Person, WebSite, optional ProfilePage, and BreadcrumbList.
 */
function buildJsonLd(meta, config) {
  const baseUrl = (config.seo?.siteUrl || SITE_URL).replace(/\/$/, '');
  const personId = `${baseUrl}/#person`;
  const websiteId = `${baseUrl}/#website`;
  const sameAs = Object.values(config.social || {}).filter(
    url => typeof url === 'string' && url.startsWith('https://')
  );

  const person = {
    '@type': 'Person',
    '@id': personId,
    name: config.studio || 'Naresh Kumawat',
    url: `${baseUrl}/`,
    image: `${baseUrl}/assets/naresh.png`,
    email: config.email ? `mailto:${config.email}` : undefined,
    jobTitle: 'Backend & Full-Stack Developer',
    hasOccupation: {
      '@type': 'Occupation',
      name: 'Software & Full-Stack Developer'
    },
    description:
      'Naresh Kumawat is a B.Tech Computer Science and Engineering student at Jawaharlal Nehru University (JNU), New Delhi, Backend Developer at CosmoDeX, and Open-Source Contributor.',
    worksFor: {
      '@type': 'Organization',
      name: 'CosmoDeX'
    },
    alumniOf: {
      '@type': 'CollegeOrUniversity',
      name: 'Jawaharlal Nehru University (JNU)',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'New Delhi',
        addressCountry: 'IN'
      }
    },
    homeLocation: {
      '@type': 'Place',
      name: 'Jaipur, Rajasthan, India'
    },
    knowsAbout: [
      'Software Development',
      'Full-Stack Development',
      'Open Source',
      'C++',
      'Python',
      'JavaScript',
      'TypeScript',
      'React',
      'Next.js',
      'Node.js',
      'Express',
      'Django',
      'FastAPI',
      'MongoDB',
      'MySQL',
      'LangChain',
      'LangGraph',
      'Docker',
      'Google Cloud',
      'Amazon S3'
    ],
    sameAs
  };

  const website = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: `${baseUrl}/`,
    name: 'Naresh Kumawat Portfolio',
    description: meta.description,
    author: { '@id': personId },
    inLanguage: 'en-IN'
  };

  const graph = [person, website];

  if (meta.profilePage) {
    graph.push({
      '@type': 'ProfilePage',
      '@id': `${meta.canonical}#profilepage`,
      url: meta.canonical,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': websiteId },
      mainEntity: { '@id': personId }
    });
  }

  if (meta.breadcrumbs?.length) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: meta.breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.item
      }))
    });
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}

/**
 * Strip duplicate Framer SEO/meta tags and inject authoritative metadata, JSON-LD,
 * optional Search Console verification, optional GA4, and on-page/image optimizations.
 */
export function applySeo(html, route, config) {
  const meta = getPageMeta(route, config);
  const verificationCode = (
    process.env.GOOGLE_SITE_VERIFICATION ||
    config.seo?.googleSiteVerification ||
    ''
  ).trim();
  const ga4Id = (process.env.GA4_MEASUREMENT_ID || config.seo?.ga4MeasurementId || '').trim();

  // Remove existing template title, description, robots, canonical, og:*, twitter:*, and remote icons.
  let out = html
    .replace(/<html([^>]*)>/i, (_, attrs) =>
      /\blang=/i.test(attrs) ? `<html${attrs}>` : `<html lang="en"${attrs}>`
    )
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta[^>]+name=["'](?:description|robots|author|google-site-verification)["'][^>]*>/gi, '')
    .replace(/<meta[^>]+(?:property|name)=["'](?:og|twitter):[^"']+["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["'][^"']*icon[^"']*["'][^>]*>/gi, '');

  const headTags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}">`,
    `<meta name="author" content="Naresh Kumawat">`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}">`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}">`,
    `<link rel="icon" href="/assets/naresh-dark.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/assets/amber-eye-closed.webp">`,
    `<meta property="og:site_name" content="Naresh Kumawat Portfolio">`,
    `<meta property="og:locale" content="en_IN">`,
    `<meta property="og:type" content="${escapeHtml(meta.ogType)}">`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}">`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}">`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(meta.ogImage)}">`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.ogAlt)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(meta.ogImage)}">`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.ogAlt)}">`,
    `<link rel="preconnect" href="https://fonts.googleapis.com">`,
    `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
    `<script type="application/ld+json">${buildJsonLd(meta, config)}</script>`
  ];

  if (route === '' && verificationCode) {
    headTags.push(`<meta name="google-site-verification" content="${escapeHtml(verificationCode)}">`);
  }

  if (ga4Id) {
    const safeId = escapeHtml(ga4Id);
    headTags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${safeId}"></script>`,
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});gtag('js',new Date());gtag('config','${safeId}',{anonymize_ip:true});</script>`
    );
  }

  out = out.replace('</head>', `${headTags.join('')}\n</head>`);

  const altBySrc = [
    ['/assets/work-0.svg', 'Hivemind AI multi-agent AI platform by Naresh Kumawat'],
    ['/assets/work-1.svg', 'ContestPulse competitive programming tracker by Naresh Kumawat'],
    ['/assets/work-2.svg', 'SmartAssist AI support assistant by Naresh Kumawat'],
    ['/assets/work-3.svg', 'GirlScript Summer of Code open-source contributions by Naresh Kumawat'],
    ['/assets/work-4.svg', 'Google Arcade Cohort 2 cloud labs by Naresh Kumawat'],
    ['/assets/naresh-dark.svg', 'Naresh Kumawat wordmark logo'],
    ['/assets/naresh-light.svg', 'Naresh Kumawat light wordmark logo'],
    ['/assets/naresh.png', 'Naresh Kumawat — Software and Full Stack Developer'],
    ['/assets/algo.webp', 'AlgoUniversity Graph Theory Programming Camp certificate'],
    ['/assets/deloitte.svg', 'Deloitte Australia Data Analytics Job Simulation'],
    ['/assets/chef.svg', 'CodeChef competitive programming profile'],
    ['/assets/stack', 'Software engineering technology stack icon'],
    ['/assets/tech', 'Developer tool icon']
  ];

  // Add contextual descriptive alt text to empty-alt images and lazy-load non-critical images.
  out = out.replace(/<img\b([^>]*)>/gi, (tag, attrs) => {
    let updated = attrs;
    const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1] || '';
    const matchedAlt =
      altBySrc.find(([prefix]) => src.includes(prefix))?.[1] ||
      'Naresh Kumawat software developer portfolio';
    if (!/\balt=/i.test(updated)) {
      updated += ` alt="${matchedAlt}"`;
    } else if (/\balt=""/i.test(updated)) {
      updated = updated.replace(/\balt=""/i, `alt="${matchedAlt}"`);
    }
    if (!/\bloading=/i.test(updated) && !/fetchpriority=["']high["']/i.test(updated)) {
      updated += ' loading="lazy"';
    }
    if (!/\bdecoding=/i.test(updated)) {
      updated += ' decoding="async"';
    }
    return `<img${updated}>`;
  });

  return out;
}
