# Naresh Kumawat portfolio

Run `npm start` with Node.js 18 or later and open http://127.0.0.1:4173. No npm dependencies are required.

The original Framer page snapshots live in index.html and pages/. The Node server applies portfolio.json to the snapshots and runtime modules, including animated text and project CMS records. Edit portfolio.json and refresh to change the copy. Keep the existing project keys to preserve Framer routes. Each project metadata array holds the focus, tools and three value/label pairs for the project page.

The homepage uses Framer's original fade and playback timing. The eye opens once and stays open. In portfolio.json, heroVideo selects the local two-second MP4 made from assets/amber-eye.png and heroPoster selects its closed-eye first frame.

personalize.mjs adapts the published Framer components, including the counters and the profile cards. Restart Node after changing this module. The original media and runtime files remain available. Run template-server.mjs on a separate port to compare the original template.

Contact, newsletter and waitlist submissions are saved locally in private/submissions.jsonl. Email delivery requires a separate provider.
