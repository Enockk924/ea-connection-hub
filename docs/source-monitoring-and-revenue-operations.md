# EA Connection Hub — Automated source monitoring and owner revenue operations

**Status:** First monitoring pipeline implemented in code; live operation depends on a successful GitHub Actions run and Firebase Hosting deployment. It is not a complete regional opportunity ingestion service.

## 1. What is implemented

- GitHub Actions scheduled monitor runs every six hours and can also be started manually.
- The monitor reads Google News keyword RSS search feeds for all six launch countries over HTTPS and also attempts the Kenya News Agency public RSS endpoint. Unreachable AfDB RSS endpoint guesses were removed from the active monitor rather than being presented as working feeds; AfDB links remain discoverable through the Official Sources Directory until a permitted, reachable feed endpoint is verified.
- It extracts headline, short summary, publisher, source URL and publication date.
- Keyword matching identifies possible jobs, internships, scholarships, tenders, funding, youth and training stories.
- Duplicate source URLs are collapsed; the newest 120 matching leads are retained.
- The generated JSON is committed to `data/source-radar.json`; it records which feeds responded and which failed so the public Radar can display source health.
- Discovery lead IDs use a URL hash to avoid collisions between long URLs that share the same prefix.
- The monitor retries rate limits and common temporary server errors, and its Git rebase step prefers the newly generated feed file if another commit updates the feed during the same run.
- The public `radar.html` page reads that JSON and links users to the original publisher.
- A matching headline is labelled as a discovery lead only. It is not automatically converted into a vacancy or a verified grant, and does not assert that an application window is open.

## 2. Current limitations

- The six-country coverage currently comes from a news-search aggregator, not direct feeds from each government. The Kenya News Agency endpoint timed out in the first test run. Direct institution feeds and documented APIs still need to be added and verified.
- A public RSS feed may include general news and may omit opportunities. Keyword matching can create false positives and miss relevant stories.
- The monitor does not log in, bypass CAPTCHA, scrape protected portals, or write to Firestore.
- No announcement is automatically represented as an approved job, grant, tender or scholarship listing.
- A human editor must open the original source, confirm the issuer, eligibility, deadline and application route, and then publish a properly sourced opportunity through a trusted moderation workflow.
- Each endpoint should be periodically checked for availability and source terms. Add a direct institutional feed only after its owner, URL, terms and reliability are reviewed.
- The pipeline is a scheduled discovery aid, not a guarantee of instant or exhaustive coverage.

## 3. Safe expansion plan

1. Add official RSS/Atom feeds and documented public APIs from the six countries, with per-source attribution, country, fetch interval and terms notes.
2. Add permitted structured feeds for government recruitment, public procurement, scholarships, youth programmes, NGOs, UN agencies, universities and recognised training providers.
3. For sources without feeds, seek permission or use official email alerts and manual editorial intake. Do not bypass logins, access controls, CAPTCHAs, rate limits or website terms.
4. Add an authenticated moderator queue backed by a trusted server-side process. Keep source candidates separate from public opportunity records.
5. Before publication, store original source URL, source institution, country, opportunity type, eligibility, application URL, published date, deadline, last checked time, reviewer, review time and status.
6. Run scheduled expiry and link-health checks. Mark expired, withdrawn, stale and corrected notices clearly; do not silently delete their audit history.
7. Add saved searches and opt-in email/push alerts only after account preferences, consent, unsubscribe and delivery safeguards are implemented.

## 4. Publication and trust rules

- The original issuer is the authority for its announcement; EA Connection Hub is an independent discovery service.
- Every imported opportunity must show the source institution, original link, country, publication date when known, last-checked date and application deadline when stated.
- Never invent a deadline, salary, eligibility requirement, grant amount, vacancy count or application link.
- Distinguish grants from loans and other credit products.
- Keep the Official Source Directory, Opportunity Radar, public opportunity discovery, basic job search and job applications free to the public.
- Never charge job seekers to browse or apply for jobs. Never charge to unlock public government announcements, scholarships, grants or youth programmes, and never take a percentage of a public grant or scholarship award.
- Never sell candidate data. Revenue must come from optional business services such as employer packages, agency tools, clearly labelled promotions, business advertising and separately agreed commercial facilitation fees.
- Sponsored placements must be labelled and cannot purchase verification or editorial approval.
- Report, correction and removal routes must be available before scaled public publishing.

## 5. Owner income strategy

Build revenue around organisations and optional business services:

1. **Recruitment agency plans:** optional paid team seats, workflow tools, multi-country profiles and reporting; keep basic discovery and job-seeker applications free.
2. **Employer hiring packages:** bundles for multiple vacancies, employer branding and applicant-management tools.
3. **Clearly labelled featured vacancies:** fixed-duration visibility after moderation; payment never guarantees applicants or hires.
4. **Premium business profiles:** optional enhanced presentation, enquiry tools and promoted placement for approved businesses.
5. **Vehicle campaign facilitation:** disclosed platform fee or commission only after an advertiser and vehicle owner sign clear campaign terms and delivery evidence is reconciled.
6. **Rental facilitation:** service fee only after provider confirmation, clear cancellation/refund terms, dispute handling and legal review in each operating country.
7. **Sponsored learning and editorial:** labelled sponsorships, newsletter sponsorships and relevant display ads; editorial coverage remains independent.
8. **Disclosed referral partnerships:** tools, training or business services with clear affiliate disclosures; recommend only useful and reputable providers.
9. **Aggregated market insights:** carefully aggregated, non-identifying reports for employers and organisations. Never sell identifiable job-seeker profiles or personal data.

## 6. Money, pricing and launch controls

- Do not publish fixed prices until provider costs, competitor pricing, taxes, consumer rules, payment rails and country currencies are checked.
- Test demand with a small number of pilot organisations before introducing subscriptions.
- Keep pricing in local currency where practical and store every amount with an ISO currency code.
- Use a licensed payment provider with server-side signature verification, idempotent webhooks, receipts, refunds, reconciliation and audit logs.
- Never collect card numbers, mobile-money PINs, passwords or one-time codes.
- Separate gross revenue, provider fees, taxes, refunds, settlements and actual owner earnings.
- No payment provider, subscription, commission or payout should be described as active until onboarding and end-to-end testing are complete.

## 7. Technical deployment

The monitor runs on GitHub Actions and commits only the public discovery JSON. When the feed changes, the monitor workflow deploys the refreshed radar data and page to Firebase Hosting. No Firebase service-account key is stored in source code. The current monitor has no Firestore write credentials and cannot approve or publish Firestore records.

## 8. Release gates

- Confirm the scheduled workflow succeeds and the JSON updates.
- Confirm Hosting publishes the radar page and JSON.
- Test malformed feed responses, timeouts, duplicates, invalid links and empty feeds.
- Confirm source attribution and last-run timestamp are visible.
- Expand only to reviewed official feeds or permitted APIs.
- Implement moderation, security rules, tests, privacy and operational review before converting discovery leads into live opportunity listings.

## 9. Structured source registry (3 December 2026)

The canonical source register is `data/source-registry.json`. It records a stable source ID, publisher, country or regional scope, opportunity categories, official source URL, access URL, retrieval method, automation status, and verification notes.

Status meanings:
- `active-automated-discovery`: the scheduled monitor currently reads this source, but the result is only a lead.
- `directory-only`: an official destination is provided for people to check; it is not automatically monitored.
- `candidate-for-direct-monitoring`: the official source is identified and worth testing, but no automation claim is made until a stable, permitted endpoint passes a technical test.
- `active-official-monitoring`: reserved for a source whose official endpoint, terms, extraction, freshness and expiry behaviour have all passed validation.
- `temporarily-unavailable` and `retired`: used for failed or withdrawn integrations; failures must remain visible rather than being silently described as healthy.

Priority direct-source candidates:
1. **East African Community employment page and e-recruitment portal** — official public vacancy destination confirmed. The page and applicant guide describe the official application route and no-fee recruitment rule. A reliable page extraction, vacancy identifier and deadline parser still need technical validation before activation.
2. **Kenya PPIP / OCDS** — official procurement portal and structured OCDS data are discoverable. The Open Contracting Data Registry reports daily updates and downloadable structured data, but notes that the publisher has not declared a data licence. Treat it as a candidate only; clarify reuse permission before bulk ingestion or republication.
3. **Uganda e-GP** — official government procurement portal listed; public endpoints and permitted automation method still need validation.

The registry is a control record, not proof that every listed website is online at this moment. The monitor must not read a candidate or directory-only source as an active feed merely because its record exists.
