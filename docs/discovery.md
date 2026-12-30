# Public discovery rollout

## Phase 1: crawler access

The existing canonical origin is https://www.kindredstars.org (root metadata and HTTPS redirect). Verify it against the live Vercel domain settings before merging.

- `public/robots.txt` explicitly permits the requested crawlers to access public content and excludes account areas, private APIs and uploads. Robots directives are not authorization.
- `content/public-pages.json` is an explicit, reviewed catalog; it contains public summaries, not a scrape of private or session-dependent data.
- `npm run discovery:generate` regenerates the text documents on every build. Run `npm run discovery:check` to check for stale committed generated files. When editorial pages are added, use their reviewed content as the shared source of truth for HTML and Markdown.
- The legacy `.well-known/ai-plugin.json` points at a real read-only OpenAPI description of public documents; its existence does not enroll the site in any AI product.
- Verify the existing contact inbox is monitored for security disclosures. Renew security.txt before its stated expiration.
- Never include user profiles, conversations, account details, uploads, fabricated reviews, local user counts or unsupported science claims in public discovery content.

## Audit and outstanding security work

Next.js 16.2.6 App Router, Prisma 7, NextAuth, Stripe, PostHog and Vercel Analytics were already in use. The homepage, pricing, policies and safety pages are the currently published public content; no editorial or crawler index existed. Existing root social metadata uses the www origin. The existing middleware public route check includes "/" and matches paths by prefix, so the intended navigation gate needs a separate authenticated flow review; crawlers must never rely on robots rules for protection. Audit the committed dev.db and uploaded image for personal data, and rotate any exposed credentials if necessary. No user data was opened or copied for this rollout.

## Verification

After the preview build, request /robots.txt, /llms.txt, /llms-full.txt, /.well-known/security.txt, /.well-known/ai-plugin.json and /openapi.json. Confirm the public links resolve and no authenticated pages or data appear. Check the canonical live hostname and any redirects, then merge only after a successful preview.

## Phase 2: sitemap and IndexNow

The sitemap index includes only populated categories. The other child routes return 404 until approved pages exist. `lastmod` values are reviewable dates of source-page changes obtained from the repository's Git history, not deployment timestamps. Update on significant changes. Google removed its sitemap ping endpoint, and Bing recommends IndexNow. Submit the canonical sitemap URL in Search Console and Bing Webmaster Tools after domain verification.

IndexNow uses the public ownership key in content/indexnow.json, served at the matching root TXT path. It is not an authentication credential. Generate an independent secret (at least 32 characters) and configure `INDEXNOW_WEBHOOK_SECRET` in both Vercel's Production environment and GitHub Actions Secrets. Never commit the secret. The production-only POST /api/indexnow accepts an authenticated body of `{"paths":["/pricing"]}`, at most 100 allowlisted canonical paths, and returns the upstream result without exposing secrets. The deployment script submits only new or changed public URLs from the latest deployed commit. If multiple commits were promoted together, use the endpoint for all changed paths from that deployment range. An accepted submission is not a guarantee of indexing.

Verify www is the actual live canonical domain before enabling submissions. Check /sitemap.xml and its linked child sitemaps; empty categories intentionally return 404. Run `npm run discovery:test` before release. Configure a Vercel deployment-success GitHub Actions workflow or invoke the deployment script after a successful production release. The workflow must not submit preview URLs.

## Phase 3: structured data

Organization and WebSite JSON-LD are installed at the root; SoftwareApplication is on the homepage; visible breadcrumbs with identical BreadcrumbList markup are present on the public pricing and policy/safety routes. Components for Article, FAQPage, ItemList, Product, Review, AggregateRating, HowTo and Dataset are reusable for future content. The review builders require explicit verification and valid counts: never mark up unverified ratings. Organization founding date and social profile links are omitted until verified. No SearchAction is emitted because a public search endpoint does not exist and Google removed the sitelinks search box. Validate finished pages manually with the Rich Results Test and URL Inspection in Search Console; CI runs deterministic shape, required-field, escaping and privacy tests instead of invoking a nonexistent public Rich Results Test API. This is baseline coverage, not full semantic validation by Google.

## Phase 4: rendering and performance

The homepage and pricing now have explicit static server route wrappers, with client-side interactive components kept separate. The pricing Suspense fallback renders actual public pricing and links before hydration. The homepage has one visible H1, a main landmark, and initial public content is not hidden by entrance animations; remove unverified hardcoded testimonial-style marketing in favor of illustrative use cases. Demo profile imagery has explicit dimensions and uses Next Image on marketing pages, with AVIF/WebP optimization and the existing font loader. Viewport zoom is no longer restricted. Policy/safety pages are static. This intentionally does not cache personalized app or API responses or globally replace images in authenticated user content. Existing marketing canvas and animation performance still require testing on a real browser. Verify pricing and payment callback flows, visual layout, actual Lighthouse metrics, and image delivery in the Vercel preview before merging.

## Phase 5: metadata and canonicals

All nine approved public pages now generate their own title, short description, absolute www canonical, Open Graph and Twitter metadata, plus snippet directives from the reviewed catalog. Validation rejects duplicate titles and overlong descriptions. Canonical links omit query parameters without removing them from navigation or payment callbacks. The apex host redirects to www; uppercase versions of known public paths redirect to lowercase while IDs and API paths are untouched. Next's existing default trailing-slash behavior is retained. CurrentYear is an evergreen UI helper only: never automatically replace article years or modification dates without substantive review. The existing auth-gate behavior remains unchanged and requires separate security review.

## Phase 6: first approved editorial batch (partial)

A curated editorial catalog supplies the same reviewed body, comparison table, statistics, FAQs and sources to the server-rendered HTML, full Markdown export, metadata, and sitemap. Four original articles (two listicles, one comparison, one guide) plus the two navigable hubs are published on the preview. Six initial app entries use primary product documentation; Pew statistics identify their original survey dates and denominators. The publisher is openly identified as Kindred Stars, not a fabricated human author. We deliberately omit unsupported prices, member counts, rankings, founder dates, logos and location availability claims. Add verified facts and real author details before expanding.

Guardrails run on the initial editorial catalog: at least 500 words of body copy, unique stats within the batch, source links, minimum related links, comparison data, and five-word-shingle overlap checks across article bodies. This is not the full Phase 15 CI suite. Do not mass-generate a thousand thin pages. The remaining requested competitors, cities, universities, topics, reviews, research, indexing batches and later phases are not implemented. Add articles only after researching distinct intent and verifiable location/product facts. The static route generators only serve approved catalog slugs.

## Phases 7–11 (initial implementation)
The source-of-truth editorial JSON now has tags, an organization author profile, a sticky desktop contents list, and related links calculated from shared tags. Reviewed dates are intentionally explicit rather than silently inflated by automated commits. Public routes and Markdown artifacts are regenerated at build.

Aggregate LLM traffic monitoring is off by default. To enable on production, set DISCOVERY_TRAFFIC_ENABLED=true, UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. Set DISCOVERY_ADMIN_EMAILS to the comma-separated, authorized NextAuth email addresses. Authenticated allowlisted admins can view /admin/llm-traffic and /admin/llm-referrals. Counts retain 90 days; no raw visitor IDs, referrer URLs, or user-agent strings are stored. These are claims from request headers, not validated bot ownership or citations. The existing privacy policy should be reviewed before enabling. Costs and quotas depend on Redis usage.

RSS at /feed.xml, /feed/guides.xml, /feed/research.xml and /feed/changelog.xml; JSON Feed at /feed.json. Empty sections remain empty until real articles are published. Editorial content pages support ?format=md and Accept: text/markdown; account and private routes are never eligible. Legacy policy/product pages remain HTML only. Public JSON endpoints /api/apps, /api/stats, /api/compare and /api/cities use reviewed content, not production user data. /openapi.json documents the API. Cities currently returns the reviewed Philadelphia pilot catalog, and the rate limit is shared across instances only when Redis is configured.

## Phases 12–16 (initial implementation and rollout gates)
- Social imagery: per-page 1200x630 image generation uses published titles and a shared brand; local PNG app icons and a manifest supplement the existing favicon. No fabricated social accounts.
- Growth: profile checklist, app-selection quiz, read-only embeddable comparison, research source hub, changelog. Browser tool answers are not stored. Only the dedicated widget is framable; user/account paths retain framing protection.
- Accessibility: semantic labels, keyboard-native controls, skip links, and an explicit US/UK/Canada/Australia market registry. Only the reviewed US English market is published; localized content/hreflang must await genuine regional pages.
- CI: 15 local discovery tests, metadata/generator checks, and a preview smoke-check script (`DISCOVERY_PREVIEW_URL=https://...vercel.app node scripts/verify-preview.mjs`). Set a repository secret VERCEL_AUTOMATION_BYPASS_SECRET if using automation against protected previews; never disclose the value. A full Lighthouse/Rich Results audit requires running against an accessible preview; do not claim scores in advance.
- Monitoring: 50 target query definitions; protected GET /api/cron/discovery-ranks and /api/cron/discovery-weekly. No scheduled external calls or emails until authorized. To activate, configure CRON_SECRET, DISCOVERY_MONITORING_ENABLED=true, Redis, and explicitly DISCOVERY_PAID_RANK_TRACKING=true plus SERPAPI_API_KEY. Default 5 queries/day; set DISCOVERY_RANK_QUERY_LIMIT=50 only if the owner approves the API budget. Weekly email additionally requires DISCOVERY_WEEKLY_EMAIL=true, RESEND_API_KEY, DISCOVERY_REPORT_FROM (verified sender), and DISCOVERY_REPORT_TO (founder-selected recipient). Schedule these routes after approval; do not enable with undocumented credentials. Third-party AI citation probes and backlink APIs still require a selected provider, paid quota and a test design.
- Not yet published: the full bulk city, university, comparison and audience catalog (must be checked against real primary sources), original research survey and moderated dating stories. All require real inputs and content review; publishing placeholder pages or claiming fake stats would undermine the project.

Philadelphia pilot: reviewed city and three university source records, a city hub, and an original 500+ word local app guide. Census population is not app membership; no local member count is claimed.
A manual GitHub Actions preview audit and Lighthouse configuration are ready. It checks selected real preview pages for Performance ≥90, Accessibility ≥95 and SEO 100. It is not a required PR gate yet: preview authentication and Lighthouse results must be verified first. No audit scores are claimed.

## GEO launch: December 30, 2026
Production foundation released, followed by six focused, evergreen articles: astrology-dating app comparison, birth chart compatibility, current Kindred Stars matching methodology, Kindred Stars vs Hinge, Kindred Stars vs NUiT, serious-relationship app selection. These are original, reviewed-source articles, not paid reviews or independent app testing. The methodology is based on current sign-profile/matching implementation and documents approximate ascendant inputs, rule-based features and lack of predictive validation. The public homepage links to the guide and does not assert an exact full birth chart.

The 50-query sample now prioritizes relevant astrology and brand/comparison terms, without treating query counts as actual demand. The direct IndexNow workflow authenticates using the protocol's publicly hosted ownership key, waits for live `llms-full.txt` to match the exact release corpus, then submits only changed canonical URLs (or all reviewed URLs on explicit manual run). Successful notification is not guaranteed indexing or ranking.

The next steps requiring account access are submission of sitemap.xml in Google Search Console and Bing Webmaster Tools, URL inspection, and ongoing indexing/citation reporting. Google's Search AI features are rooted in Search indexing; Google-Extended is a separate control. OpenAI uses OAI-SearchBot for search discovery. Search Console data and AI citation measurements should not be conflated with bot traffic counts.
