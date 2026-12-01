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

### Completed foundations

- [x] Dedicated public GitHub repository created.
- [x] Initial responsive homepage committed, including three advertisement placeholders.
- [x] Firebase project, Cloud Firestore database and Email/Password authentication provider configured.
- [x] Firebase web app registered and client initialization committed to the repository.
- [x] Account access page committed at `auth.html`.
- [x] Initial role and data model documented.
- [x] Secure role-request pathway added to the proposed Firestore rules, with automated allow/deny tests.
- [x] Latest GitHub Actions Firestore emulator test run passed on 1 December 2026.

### Still to build and verify

- [ ] Complete role-specific permissions for all approved user workflows.
- [ ] Role-based profiles and dashboards.
- [ ] Jobs, talent, car hire, advertising and marketplace workflows.
- [ ] News publishing and editorial controls.
- [ ] Moderation, reporting, verification and privacy controls.
- [ ] Full security review and live deployment.
- [ ] Live-browser testing of registration, sign-in, email verification and password reset.
- [ ] Custom domain and AdSense readiness review.

**Important:** The current homepage is an early public-facing project shell. Accounts, live listings, applications, rentals, payments and news publishing are not yet operational. Do not treat it as a production service.

## Repository

https://github.com/Enockk924/ea-connection-hub

## Account access

- The account access page is committed at `auth.html`.
- The homepage links to the sign-in and registration page.
- The page is designed for Firebase Authentication email/password registration, sign-in, email verification and password reset.
- The page has not yet been deployed or tested in a live browser.
- Role-specific profiles and dashboards are not active.
- Do not treat this early account page as evidence that job applications, employer listings, rentals or payments are operational.

## Firestore security baseline

- A conservative `firestore.rules` file is committed for review and later deployment.
- Public discovery reads are limited to explicitly published/public records in the named listing collections.
- User account records are private to the signed-in owner and trusted admins.
- Application and rental-enquiry records are not publicly readable; client writes remain disabled until their schemas and validation are implemented.
- Listing writes and administrative access require a trusted server-side Firebase Authentication custom claim.
- A signed-in user can submit a limited role request for their own account; users cannot approve their own requests or grant themselves admin access.
- Unlisted collections are denied by default.
- These proposed rules have **not** been published to Firebase or tested in the Firebase Rules Playground. The live Firebase database should remain on its existing deny-all rules until the complete permission model is reviewed and approved.

## Local Firestore rules tests

- [x] Added Firebase Emulator configuration in `firebase.json`.
- [x] Added isolated Node test dependencies and scripts in `package.json`.
- [x] Added automated allow/deny tests in `tests/firestore.rules.test.js`.
- [x] Added tests for the restricted role-request creation and protection against unauthorized changes.
- [x] GitHub Actions Firestore emulator test run passed on 1 December 2026, including the role-request tests.

Run locally with Node.js installed:

```sh
npm install
npm run test:rules
```

The test command targets the isolated emulator project ID `ea-connection-hub-rules-test`, not the live Firebase project. The emulator uses the repository's `firestore.rules` file. The passing automated suite is an important development check, but it does not mean all role-specific workflows are implemented or that the proposed rules are ready for production. Extend the tests as each workflow is built. Do not publish the proposed rules to the live Firebase project until the complete permission model is implemented and reviewed.

## Role and data model

- The first role and data model specification is documented in [docs/role-and-data-model.md](docs/role-and-data-model.md).
- It defines the account approval lifecycle, listing ownership, moderation, private workflow collections and release gates.
- This is a design baseline; full role-specific permissions and dashboards are not yet enabled.

## Advertising placement preparation

Three responsive advertisement spaces have been added to the homepage layout. They are reserved placeholders only: no advertising network script, live ads, tracking code or AdSense account approval is implied. AdSense code should only be added after the site is deployed, the required pages and original content are ready, and the site has been reviewed for policy compliance.
