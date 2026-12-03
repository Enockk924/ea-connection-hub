# EA Connection Hub — Platform Reality Audit
**Audit date:** 3 December 2026  
**Repository:** `Enockk924/ea-connection-hub`  
**Branch:** `main`  
**Purpose:** Establish what the current code actually does before expanding public promises or enabling transactions.

This is a code-and-configuration audit, not a live penetration test, legal opinion, or proof that every Firebase production setting has been independently inspected. A successful Hosting deployment proves publication of files, not end-to-end operation of every service.

## Executive result

The project has a useful public foundation and a deliberately restrictive Firestore security baseline. The main risk is not that the project has no substance; it is that public copy can describe future services in a way visitors may interpret as available today. The next phase must connect every public promise to a tested workflow and an accurate status label.

## Verified in repository

| Area | Current evidence | Accurate status |
|---|---|---|
| Website hosting | Firebase Hosting workflow exists; recent vehicle comparison deployment run 47100429969 succeeded | Live website deployment |
| Account access | `auth.html` uses Firebase email/password create, sign-in, email verification and password reset | Login and registration code implemented; test end-to-end in production before calling fully operational |
| Role requests | Signup writes a pending request to `roleRequests/{uid}`; rules restrict role values and do not grant privileges | Request workflow implemented; approval/admin operations not established by this audit |
| Public directory | `browse.html` reads approved records from Firestore collections with a 50-record limit and country/category filters | Public discovery implemented; real inventory depends on approved records |
| Listing details | `details.html` checks published/public status and rejects records whose `expiresAt` is in the past | Public detail view implemented for configured record types |
| Opportunity Radar | `scripts/monitor-sources.mjs` checks six country-specific Google News search feeds plus Kenya News Agency RSS | Scheduled discovery leads, not verified opportunities |
| Source directory | `sources.html` distinguishes active discovery feeds from official candidates and directory links | Directory available; candidate portals are not represented as active monitors |
| Auto Marketplace | Dedicated page queries published public vehicle sale records and includes local compare functionality | Public discovery and local comparison implemented; no public seller publishing workflow confirmed |
| Fleet Media | Dedicated page reads published public campaign records | Campaign discovery page implemented; campaign creation, matching, installation verification, reporting and payments are not active |
| Mobility | Dedicated introduction page exists | Informational page; booking workflow not established |
| Firestore security | Public reads limited to approved public records; most writes admin-only; default deny | Conservative baseline present; role-specific user workflows intentionally locked |
| Automated rules tests | Test harness and workflow exist | Test suite exists; each future permission change must pass tests |

## Important implementation details and limits

### 1. Authentication is not the same as a complete member workspace
The account page implements email/password registration, sign-in, email verification and password reset. A user selecting a role submits a request; the selected role does not grant permissions. After sign-in, the current page explicitly says the dashboard will be added in a later stage. Do not advertise worker, employer, agency, dealer or advertiser dashboards as live.

### 2. Public directory and details
The directory queries published records and applies country/category/search filtering in the browser. It limits each source query to 50 records. It uses separate public-profile handling for talent records. The details page rechecks public status and expiry before showing a record. Pagination, comprehensive full-text search, owner submission and role-specific management are not established by this audit.

### 3. Opportunity Radar
The monitor has seven configured feeds: six Google News keyword searches (one per target country) and Kenya News Agency RSS. It filters headline/description signals, allowed source hosts, dates and duplicates; it removes expired items with a clearly parsed deadline and prunes old items when a successful feed refresh no longer contains them. If a feed fails, its existing leads are retained. Monitoring is scheduled, not continuous.

Important limits:
- Google News is an aggregator/search feed, not a direct feed from every issuing institution.
- Kenya News Agency is a news source, not the issuing authority for every announcement.
- The script's deadline parser only recognises a limited set of explicit date formats and may miss or misread some natural-language deadlines.
- A successful feed refresh can remove a story that temporarily disappears from that feed; the page should continue to describe the output as discovery leads.
- A discovery lead must be checked against the original issuing institution before it can be called reviewed or verified.
- Direct official-source monitoring is not yet established for the candidate portals in the source registry.

### 4. Firestore permissions
The current rules allow public reads only for records meeting published/public conditions (with the talent public-profile exception). Writes to core public collections are admin-only. A user may create their own pending role request with a strict field allowlist. Private applications and rental enquiries are readable only by admins and the relevant requester under current rules; writes remain admin-only. The default rule denies everything else.

This is safer than enabling browser writes prematurely. Do not loosen the rules merely to make a button appear functional. First define server-side validation, ownership, organisation membership, role scope, moderation, abuse controls and tests.

## Public wording corrections to maintain

Use these distinctions consistently:
- Account creation/sign-in is implemented; role approval and member dashboards are not yet a complete service.
- Browse and detail pages can display real approved records; this does not mean inventory is currently available in every division or country.
- Opportunity Radar automatically discovers leads; it does not automatically verify vacancies, grants, tenders or scholarships.
- Official-source directory links are not the same as active automated integrations.
- Mobility is an introduction/discovery page until provider availability, enquiry handling, booking confirmation, cancellation and support workflows exist.
- Fleet Media campaign discovery is not the same as a working advertiser-to-fleet campaign service.
- Auto Marketplace public discovery/comparison is not the same as a working seller onboarding, moderation and enquiry-management system.
- Verification must always state exactly what was checked, by whom and when. Registration, payment, publication and a directory entry are not verification.

## Priority backlog — in delivery order

### P0 — Truth and quality controls
1. Maintain a feature-status register that maps each homepage claim and call-to-action to its actual destination and workflow.
2. Remove or qualify any wording that implies a future dashboard, booking, campaign, seller submission or verification operation is already live.
3. Test all internal links, query parameters, mobile navigation, empty states and error states.
4. Add clear last-updated/source metadata and a correction/report route where public records are displayed.

### P1 — Shared account and organisation foundation
1. Define a safe member landing page after sign-in that shows account status and pending role requests without pretending a dashboard exists.
2. Define admin-only role review and organisation approval processes with audit trails.
3. Define organisation membership and role scopes; an agency must require a valid employer mandate for each vacancy.
4. Add user-facing account privacy, terms, support and account closure information before collecting additional personal data.

### P2 — First complete transactional workflow
Select one workflow and complete it end-to-end, including schema, server-side validation, permissions, moderation, user notifications, support, audit events and positive/negative emulator tests. Recommended first pilot: employer vacancy submission and moderation, followed by private job applications.

### P3 — Marketplace and commercial workflows
Build seller submission/moderation and private buyer enquiries; provider availability and rental enquiries; advertiser campaign briefs and vehicle-owner opt-in. Payments remain disabled until provider, legal, tax, refund, webhook, reconciliation, fraud and dispute controls are ready.

### P4 — Regional scale
Add direct official-source integrations only after technical testing and publisher terms review. Add local country operations, currency handling, support, legal review and measured reporting country by country.

## Release acceptance checklist

A feature may be labelled **Live** only when:
- Its public entry point works on mobile and desktop.
- The intended user can complete the full workflow, not merely open a page.
- Authentication and permissions are tested for allowed and forbidden users.
- Data validation, error handling and abuse controls exist.
- The user receives a clear outcome and next step.
- Privacy, support, correction and dispute routes are documented where relevant.
- Automated tests pass and the deployed version is verified.
- Public copy accurately describes the scope and limitations.

**Operating rule:** Make it useful, make it safe, make it truthful, prove it works, then scale it.
