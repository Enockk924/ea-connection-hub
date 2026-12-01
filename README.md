# EA Connection Hub

**Opportunity has no borders.**

EA Connection Hub is a planned regional platform connecting people, employers, agencies, vehicle owners, advertisers and businesses across East Africa.

## Initial regional scope

- Kenya
- Uganda
- Tanzania
- Rwanda
- Burundi
- South Sudan

## Platform divisions

1. **EA Jobs & Recruitment** — direct employers, recruitment agencies, companies and household employers.
2. **EA Talent & Work** — worker profiles, skills, availability, freelance and temporary work.
3. **EA Car Hire & Rentals** — rental companies and private vehicle owners, with location, vehicle and date discovery.
4. **EA Brand on Wheels** — vehicle advertising opportunities connecting brands with eligible vehicle owners and fleets.
5. **EA Business Marketplace** — business profiles, products, services and commercial opportunities.
6. **EA Opportunities & Learning** — tenders, scholarships, training, funding and other opportunities.
7. **EA Connect News & Insights** — original regional reporting and practical explainers, with clear sourcing and sponsored-content labelling.

## Development principles

- Public browsing should not require registration.
- Registration is required for actions such as applying, publishing listings, managing rentals or running campaigns.
- Role-based accounts and dashboards.
- Recruitment agencies can manage vacancies for multiple client companies.
- Job seeker access remains free as the baseline.
- Verification, reporting, moderation and transparent charges are core requirements.
- Never publish fabricated listings, testimonials, news or partner claims.
- Do not activate payments or commissions until the legal, tax, consumer-protection and data-protection requirements for the relevant countries have been reviewed.

## Current status

- [x] Dedicated public GitHub repository created.
- [x] Initial responsive homepage committed.
- [x] Firebase project, Cloud Firestore database and Email/Password authentication provider configured.
- [x] Firebase web app registered and client initialization committed to the repository (deployment and live verification still pending).
- [ ] Secure Firestore rules, role-based dashboards and permissions.
- [ ] Jobs, talent, car hire, advertising and marketplace workflows.
- [ ] News publishing and editorial controls.
- [ ] Moderation, reporting, verification and privacy controls.
- [ ] Testing, security review and deployment.
- [ ] Custom domain and AdSense readiness review.

**Important:** The current homepage is an early public-facing project shell. Accounts, live listings, applications, rentals, payments and news publishing are not yet operational. Do not treat it as a production service.

## Repository

https://github.com/Enockk924/ea-connection-hub


## Account access milestone

- An account access page is now committed at `auth.html`.
- The homepage links to the sign-in and registration page.
- The page uses Firebase Authentication email/password registration, sign-in, email verification and password reset.
- The account access page has not yet been deployed or tested in a live browser.
- Role-specific profiles and dashboards are not active yet. Firestore rules remain private/deny-all until secure, role-aware rules are prepared and reviewed.
- Do not use this early account page as evidence that job applications, employer listings, rentals or payments are operational.


## Firestore security baseline

- A conservative `firestore.rules` file is committed for review and later deployment.
- Public discovery reads are limited to explicitly published/public records in the named listing collections.
- User account records are private to the signed-in owner and trusted admins.
- Application and rental-enquiry records are not publicly readable; client writes remain disabled until their schemas and validation are implemented.
- Listing writes and administrative access require a trusted server-side Firebase Authentication custom claim.
- Unlisted collections are denied by default.
- These rules have been committed to the repository but have **not** been published to Firebase or tested in the Firebase Rules Playground. Keep the existing deny-all rules in Firebase until the new rules are reviewed and tested against the completed data model.


## Local Firestore rules tests

- [x] Added Firebase Emulator configuration in `firebase.json`.
- [x] Added isolated Node test dependencies and scripts in `package.json`.
- [x] Added automated allow/deny tests in `tests/firestore.rules.test.js`.
- [x] GitHub Actions installed dependencies and passed the Firestore emulator rules test suite on 1 December 2026.
- [ ] Run the tests locally as an additional maintainer check.
- [ ] Extend tests to cover the approved role-specific workflows before production deployment.

Run locally with Node.js installed:

```sh
npm install
npm run test:rules
```

The test command targets the isolated emulator project ID `ea-connection-hub-rules-test`, not the live Firebase project. The emulator uses the repository's `firestore.rules` file. The GitHub Actions emulator test job passed on 1 December 2026. The test suite currently validates the conservative baseline; additional role-specific workflow tests are still required. Do not publish proposed rules to the live Firebase project until the expanded permission model is implemented and reviewed.

## Role and data model

- The first role and data model specification is documented in [docs/role-and-data-model.md](docs/role-and-data-model.md).
- It defines the account approval lifecycle, listing ownership, moderation, private workflow collections and release gates.
- This is a design baseline; role-specific permissions and dashboards are not yet enabled.


Advertising placement preparation
Three responsive advertisement spaces have been added to the homepage layout. They are reserved placeholders only: no advertising network script, live ads, tracking code or AdSense account approval is implied. AdSense code should only be added after the site is deployed, the required pages and original content are ready, and the site has been reviewed for policy compliance.
