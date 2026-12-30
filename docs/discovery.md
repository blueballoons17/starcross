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
