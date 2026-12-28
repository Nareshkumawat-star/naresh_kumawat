// Published text provides stable lookup keys for the saved pages and CMS.
const originalProjects = {
  "arjuna": {
    "name": "Arjuna",
    "summary": "Personal Portfolio Website for talented design engineer",
    "description": "A clean and strategic portfolio website for a design engineer, built in Framer to showcase projects, personality, and process.",
    "website": "https://arjuna.framer.media/",
    "challenge": "Arjuna is a skilled design engineer with a strong portfolio, but his online presence didn’t reflect the quality of his work. He needed a personal site that could showcase his experience, process, and personality — while also making it easy for potential clients or teams to reach out. The old layout felt flat, lacked structure, and didn’t support storytelling.",
    "solution": "We built a sleek one-page website in Framer, designed to highlight work without feeling overwhelming. The layout is built around clarity — short project summaries, smooth scroll sections, and a contact CTA always within reach. We also added a CMS to manage future case studies and blog posts, making it easy to scale over time. The tone and visuals were inspired by the name \"Arjuna\" — calm, focused, and intentional.",
    "result": "Arjuna’s site now reflects his skill and focus — helping him stand out in a competitive industry and connect with more aligned opportunities."
  },
  "bima": {
    "name": "Bima",
    "summary": "Website and branding for AI Automation Company",
    "description": "A bold and conversion-focused website for an AI automation agency, complete with branding and Framer integration.",
    "website": "https://bima.framer.media/",
    "challenge": "Bima offers smart automation tools powered by AI — but their offer felt too technical and unclear for most visitors. They lacked a consistent brand, had no focused messaging, and struggled to convert traffic into demos or leads.",
    "solution": "We developed a bold, clean brand identity with colors and typography that spoke “tech with trust.” We built the website in Framer with scroll-based storytelling, modular service sections, and clear CTAs to drive demo bookings. A CMS was set up for resources and lead-gen content, giving the team control without complexity.",
    "result": "Bima’s new site gave them a stronger digital presence that’s fast, confident, and built to convert."
  },
  "mandala": {
    "name": "Mandala",
    "summary": "Website and branding for Design Agency",
    "description": " A high-trust website for a marketing agency, designed to feel premium and personal.",
    "website": "https://mandala.framer.website/",
    "challenge": "Batavia is a growing fashion label that needed more than a basic shop — they wanted a brand identity and website that felt as elevated as their products. But they had no visual system, a slow old site, and lacked a layout that could balance editorial style with shopping functionality.",
    "solution": "We built a fast, mobile-first Framer site paired with a full brand system — logo, color, typography, and tone. Product sections were merged with storytelling to create a lookbook feel. The result: a brand that feels sharp, timeless, and ready to scale.",
    "result": "The new brand and website helped Batavia feel more premium, while also improving performance and engagement."
  },
  "batavia": {
    "name": "Batavia",
    "summary": "Website and branding for award-winning fashion brand",
    "description": "Fashion e-commerce website and branding crafted for a modern clothing brand, built for conversions and clean visuals.",
    "website": "https://batavia.framer.website/",
    "challenge": "Mandala needed a site that matched their calm, strategic tone — but their existing site was stiff, templated, and didn’t build trust. It lacked structure, clear case studies, and strong visuals to support the value they bring.",
    "solution": "We created a clean, scroll-based Framer site with soft animations and strong layout rhythm. Services were highlighted through modular blocks, and we built a CMS for case studies and blog posts. The tone was designed to feel calm but confident, with a strong sense of hierarchy and space.",
    "result": "Mandala’s refreshed site helped them attract more aligned clients while positioning them as a calm authority in their space."
  },
  "blockhaus": {
    "name": "Blockhaus",
    "summary": "Website and branding for streetwear fashion ecommerce",
    "description": "A bold, Gen Z-friendly e-commerce site with scroll-based interactions, built with Framer and backed by sharp copy.",
    "website": "https://blockhaus.framer.website/",
    "challenge": "Blockhaus wanted to attract Gen Z shoppers — but their original website was plain, generic, and lacked a clear voice. They needed something with personality, speed, and strong interaction — all without overwhelming the buying experience. Their biggest challenge was blending fun with function.",
    "solution": "We led the project with copy: playful headlines, sharp CTAs, and confident microcopy. Then we designed a custom Framer site with scroll-triggered content, hover reveals, and bold, modular sections. Every interaction was crafted to match Gen Z behavior: swipe, scroll, and decide fast.",
    "result": "The new site gave Blockhaus a unique voice and visual rhythm that connected instantly with their audience."
  }
};

const mappingsCache = new WeakMap();

export function projectTextMappings(projects = {}) {
  const cached = projects && typeof projects === 'object' ? mappingsCache.get(projects) : null;
  if (cached) return cached;
  const mappings = {};
  for (const [slug, defaults] of Object.entries(originalProjects)) {
    for (const [field, original] of Object.entries(defaults)) {
      const edited = projects[slug]?.[field];
      if (typeof edited !== 'string' || edited === original) continue;
      mappings[original] = edited;
      // The published Blockhaus challenge includes inline emphasis.
      if (slug === 'blockhaus' && field === 'challenge') {
        mappings[original.replace('fun with function.', '<em class="framer-text">fun</em> with <em class="framer-text">function</em>.')] = edited;
      }
    }
  }
  if (projects && typeof projects === 'object') mappingsCache.set(projects, mappings);
  return mappings;
}
