# EA Connection Hub

**Opportunity has no borders.**

EA Connection Hub is being built as a regional platform connecting people, employers, recruitment agencies, vehicle owners, advertisers and businesses across East Africa.

## Initial regional scope

Kenya · Uganda · Tanzania · Rwanda · Burundi · South Sudan

## Platform divisions

1. **EA Jobs & Recruitment** — direct employers, household employers where lawful, recruitment agencies and vacancy workflows.
2. **EA Talent & Work** — worker profiles, skills, professional discovery, freelance and temporary work.
3. **EA Auto Marketplace** — new and used vehicle discovery, dealers, private sellers and buyer enquiries.
4. **EA Mobility & Car Hire Network** — self-drive, chauffeur-driven, corporate transport, rentals and fleet providers.
5. **EA Fleet Media** — consent-based vehicle advertising campaigns connecting brands, agencies and participating fleets.
6. **EA Business Marketplace** — business profiles, products, services, suppliers and commercial enquiries.
7. **EA Opportunities & Learning** — tenders, scholarships, training, funding and public programmes.
8. **EA Connect News & Insights** — sourced regional updates and practical explainers, with clear sourcing and sponsored-content labelling.

## Product principles

- Public browsing should not require registration.
- Registration is required for account actions such as applying, publishing listings, managing rentals or running campaigns.
- Role-based accounts and dashboards.
- Recruitment agencies can work for multiple employers only through explicit, scoped authorisation.
- Job-seeker access and applying should remain free as the baseline.
- Verification, reporting, moderation, privacy and transparent charges are core requirements.
- Never publish fabricated listings, testimonials, news, income claims or partner claims.
- Do not activate payments or commissions until provider onboarding and legal, tax, consumer-protection and data-protection requirements have been reviewed in the relevant countries.

## Current implementation status

### Existing foundations

- [x] Public GitHub repository and responsive homepage.
- Public discovery page (`browse.html`) with country, division and keyword filters for published public records only.
- Public listing detail page (`details.html`) that rechecks publication visibility and expiry before showing allowlisted fields.
- Official opportunity-source directory (`sources.html`) linking to verified government recruitment and programme sources, starting with Kenya and Tanzania.
- Scheduled six-country Google News RSS keyword discovery plus a Kenya News Agency RSS attempt (`scripts/monitor-sources.mjs`) and public Opportunity Radar (`radar.html`); results are discovery leads requiring human verification, not verified opportunities.
- [x] Firebase project and web app configuration.
- [x] Firebase Authentication account-access page with email/password flows.
- [x] Role-request flow; requested roles do not grant privileges automatically.
- [x] Firestore role/data baseline and deny-by-default security approach.
- [x] Firestore emulator allow/deny tests and GitHub Actions test workflow.
- [x] Firebase Hosting deployment workflow.
- [x] Dedicated recruitment-agency introduction section on the homepage.
- [x] Trust & Safety Centre with practical scam-prevention guidance, private verified-user in-platform report submission and a trusted-admin moderation queue. Reports are private, user-linked and do not store reporter email or phone details in the report record.
- [x] EA Opportunity Intelligence page with an in-browser pathway planner for work, learning, business and tender goals; the planner does not collect or save answers.
- [x] Opportunity pathway planner connects selected goals and countries to relevant official publishers in `data/source-registry.json`, with direct source links plus filtered Hub browsing and Opportunity Radar routes; it does not claim live matching or confirmed open notices.
- [x] Private Opportunity Passport draft builder with live preview, local JSON export and print/PDF option; no server storage, publication, verification or account linking is claimed.
- [x] Consent-led share-copy builder: users select individual profile fields, preview the exact share copy and explicitly confirm before exporting a separate JSON file. Sharing remains user-controlled and offline; no public profile is created.
- [x] Six-country regional mobility guide with official starting links for Kenya, Uganda, Tanzania, Rwanda, Burundi and South Sudan; explains the EAC framework and the need to confirm host-country work and residence procedures.
- [x] Verified-account opportunity submission intake with a strict private Firestore schema; submissions remain pending and are never published automatically.
- [x] Trusted-admin-only review queue with approval-for-editorial-review or decline decisions.
- [x] Trusted-admin editorial publication workspace: approved submissions can be atomically converted into public, source-linked opportunity records; the original private submission is marked published in the same batch.

- [x] Homepage entry point for Opportunity Intelligence and Commons photo credits/licence links.
- [x] Production blueprint, owner revenue plan and staged release gates.
- [x] Detailed Firestore schema contracts for all divisions, agency mandates and financial records.
- Agency profile lifecycle: `agency-profile.html` (private owner workspace), `agency-review.html` (trusted admin queue), `agency-directory.html` (safe public directory records without owner account IDs).
- Initial agency mandate lifecycle: `agency-mandates.html` lets approved employer owners invite a reviewed agency to promote one published vacancy; agency owners can accept or decline; employers can revoke. The first release grants no access to applicant records or candidate contact data.
- Talent profile lifecycle: `talent-profile.html` (private owner workspace), `talent-review.html` (trusted moderation queue), and `talentDirectory` (safe public records). Public profiles require explicit consent and can be withdrawn; contact details and CVs are not published.
- Employer-to-worker interest workflow: `talent-interest.html` sends a one-time request, `talent-interests.html` lets workers accept/decline/revoke phone sharing, and `employer-interests.html` lets the approved employer owner track sent requests. Phone details are visible to the employer only after explicit worker consent; the new employer dashboard and query index are in the development branch pending CI and deployment.

### Limited components and features still in development

- [x] Initial scheduled RSS keyword monitor and public discovery-lead radar (six-country news-search feeds plus a Kenya News Agency feed attempt). This is a discovery aid only: feed coverage is incomplete, results are unverified leads, and it is not a production-grade opportunity importer.
- [ ] Multi-country official-feed coverage, verified announcement summaries, human moderation queue, expiry checks, search pagination, richer filters, saved searches and authenticated account actions remain in development.
- [ ] Opportunity Passport with owner-controlled professional profiles, consent-led sharing and verified credential workflows.
- [ ] Live opportunity-to-profile matching and evidence-based skills-gap guidance.
- [ ] Complete role-specific dashboards and profile workflows.
- [ ] Applicant workflow first implementation added: public job detail routing, verified one-per-job applications, private applicant tracker and employer-only review statuses. Security tests have been added; deployment and end-to-end verification are still pending.
- [x] Approved recruitment agencies can create private public-profile drafts, submit them for trusted review, and appear in a public directory only after publication. Initial employer-authorised vacancy-promotion mandates are implemented with acceptance, revocation and no candidate-data access.
- [ ] Talent discovery with private-data protections.
- [ ] Vehicle listings, rental enquiries and confirmed booking workflow.
- [ ] Vehicle advertising campaign workflow.
- [ ] Business directory and marketplace enquiries.
- [ ] Reviewed opportunities directory and editorial publishing.
- [ ] In-platform reporting submissions, moderation case queue, case tracking, verification operations and staffed support processes.
- [ ] Professional AI assistant connected to approved knowledge and real public listings.
- [ ] Payment provider onboarding, subscriptions, checkout, refunds and owner finance dashboard.
- [ ] End-to-end production security, privacy, accessibility and operational review.

**Important:** A successful website deployment means the website files were published; it does not mean all business workflows are operational. Planned features must remain clearly labelled until implemented, tested and verified in the live environment. Do not treat sample data as real listings.

### Private safety reporting
- Verified signed-in users can report a listing, account or other concern through `report.html`.
- Reports are private to the reporter and trusted administrators; only administrators can change case status and add moderation notes.
- `moderation-reports.html` provides the restricted review queue. The report form does not collect identity documents, passwords, PINs or payment credentials.

## Product, data and revenue blueprints

- [Master product charter and operating standard](docs/master-product-charter-and-operating-standard.md)

- [Production blueprint and revenue plan](docs/production-blueprint-and-revenue-plan.md)
- [Source monitoring and revenue operations](docs/source-monitoring-and-revenue-operations.md)
- [Firestore schema contracts](docs/firestore-schema-contracts.md)
- [Role and data model baseline](docs/role-and-data-model.md)

These documents describe the intended system; they do not mean the planned features are already active.

## Repository and live website

- Repository: https://github.com/Enockk924/ea-connection-hub
- Website: https://ea-connection-hub.web.app
- Account access page: https://ea-connection-hub.web.app/auth.html

## Development and security

- Security rules: `firestore.rules`
- Rules tests: `tests/firestore.rules.test.js`
- CI workflows: `.github/workflows/`

The current rules and tests are a security foundation, not proof that every proposed workflow has been implemented. Every new collection and user action must have a written schema, least-privilege rules, positive and negative tests, and a reviewed deployment before it is exposed to real users.

Run the Firestore rules suite locally with Node.js installed:

```sh
npm install
npm run test:rules
```

The test command targets an isolated emulator project ID, not the live production database.

## Revenue policy

Potential platform income includes optional agency subscriptions, featured vacancies, employer packages, premium business profiles, vehicle-campaign service fees, rental service fees, clearly labelled advertising and disclosed partnerships. These are planned revenue models, not currently active income. Do not charge job seekers to apply or promise jobs or earnings. Do not call gross sales profit. The owner finance dashboard must reconcile provider transactions, refunds, fees, taxes, settlements and payouts.

## Advertising

Three responsive advertisement spaces are reserved in the homepage layout. They are placeholders only; no advertising network script, live ads or AdSense approval is implied. Advertising should be enabled only after original content, policy pages, traffic quality and applicable platform requirements have been reviewed.


### Consent-based talent interest requests
- Approved employer owners can send one private interest request per published talent profile.
- Talent owners receive requests in a private inbox and choose to accept and share the phone number saved in their private applicant profile, or decline.
- Phone numbers are never included in the public talent directory. Employers can read a number only after the talent owner explicitly accepts and shares it.
- Talent owners can revoke phone sharing inside the Hub; this blocks further access to the phone number in that request. A recipient may already have seen or saved contact information previously displayed.
- No CV, email address, exact home address or identity information is shared by this workflow.
