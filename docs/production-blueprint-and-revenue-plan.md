# EA Connection Hub — Production Blueprint and Revenue Plan

**Product promise:** Opportunity has no borders.  
**Initial region:** Kenya, Uganda, Tanzania, Rwanda, Burundi and South Sudan.  
**Status:** Build specification. This document does not claim that planned features, listings, payments or income are live.

## 1. Product outcome

Build one regional platform with public discovery and secure, role-based tools for:

1. EA Jobs & Recruitment
2. EA Talent & Work
3. EA Car Hire & Rentals
4. EA Brand on Wheels
5. EA Business Marketplace
6. EA Opportunities & Learning
7. EA Connect News & Insights (editorial and learning content)

Visitors should be able to browse public information without signing in. Registration is required only for account actions. Mobile-first design, low-bandwidth support, accessible forms, clear country/currency/language context and transparent fees are baseline requirements.

## 2. Account types and workspaces

- Job seeker / worker
- Direct employer / household employer
- Recruitment agency
- Vehicle owner / rental provider
- Renter / customer
- Brand / advertiser
- Business / service provider
- Moderator
- Platform administrator

A selected role is only a request. Approval and permissions must be granted by a trusted server-side process. A person may eventually hold more than one approved role, but each workspace and permission must be explicit.

### Recruitment agency workspace

- Agency application and review queue.
- Public agency profile with legal/trading name, registration jurisdiction, verified contact channels, countries served, sectors, services, languages and evidence review status.
- Public directory searchable by country, sector and specialisation.
- Employer invitation / mandate workflow for each vacancy or recruitment assignment.
- Agency acceptance or rejection of a mandate.
- Scoped access: an agency sees only vacancies and candidate information explicitly authorised for that mandate.
- Candidate pipeline with minimal necessary personal information, consent records and access logs.
- Vacancy management, status updates, communication history and expiry.
- Employer revocation, mandate expiry and dispute/reporting tools.
- Admin controls for suspension, verification renewal and audit history.

An agency must never gain access to all employer vacancies or applicant records merely because it has an agency account. No public display of sensitive candidate data.

## 3. Division workflows

### Jobs & Recruitment
Public job search and filters; employer/agency vacancy submission; moderation; job detail pages; application consent; applicant tracking; employer/agency review; status notifications; expiry and reporting. No fabricated vacancies.

### Talent & Work
Worker-controlled public profile with skills, experience, availability and preferred locations; private contact details separated from public profile; visibility controls; employer/agency access only where authorised; profile pause/delete controls.

### Car Hire & Rentals
Vehicle/provider profiles, location, type, dates, terms, availability and moderation; rental enquiry and owner response; no assumption that a booking is confirmed until the provider confirms it; clear deposits, cancellation and damage terms before payment integration.

### Brand on Wheels
Advertiser campaign brief, route/area, duration, vehicle eligibility, owner applications, review, written campaign agreement, delivery evidence and payment/reconciliation. Do not promise earnings or campaign availability before a real advertiser confirms.

### Business Marketplace
Approved business profiles, categories, location, services/products, contact preference, enquiry workflow, reporting and optional paid visibility. No fabricated merchants or reviews.

### Opportunities & Learning
Reviewed tenders, scholarships, training, funding and other opportunities with source, eligibility, deadline, country, last-checked date and report link. Clearly label external opportunities and never imply affiliation without permission.

### News & Insights
Editorial workflow, author/reviewer, source links, corrections policy, publication date, sponsored-content labels and conflict disclosures. Do not publish copied or invented reporting.

## 4. Shared platform capabilities

- Public search, filters, country and city/location selectors.
- Responsive navigation and accessible mobile forms.
- Email verification, password reset and account recovery.
- Role requests, approval, suspension and account deletion process.
- Role-specific dashboards and notifications.
- Moderation queue, verification records, reports and appeals.
- Privacy notice, terms, community rules, agency/employer terms and fee schedule.
- Help centre, contact/support route and professional AI assistant.
- Audit trail for administrative and sensitive actions.
- Backups, monitoring, error reporting, rate limits, anti-spam and abuse controls.
- Data export and deletion workflows subject to lawful retention obligations.
- English first; Swahili localisation planned with reviewed translations. Other languages can follow.
- Currency display must be country-aware; store monetary values with currency codes and never silently convert or mix currencies.

## 5. Professional AI assistant

Deliver in safe stages:

1. Public help assistant answering platform, account, safety and general opportunity-navigation questions using an approved knowledge base.
2. Public discovery assistant that searches only real, published, current platform records and cites/links the matching listing.
3. Signed-in role-aware assistant that receives only the minimum authorised data for the current user.
4. Confirmed actions such as preparing a draft vacancy or enquiry; user reviews and submits.
5. More advanced actions only through server-side permission checks, explicit confirmation, rate limits and audit logs.

The assistant must say when it does not know, must not invent listings, guarantee employment or earnings, provide legal certainty, expose private data, or approve accounts. API credentials must remain in server-side secrets, never browser code. Provide abuse controls, cost limits and a clear privacy notice. Do not launch an AI chat widget that merely pretends to search live listings.

## 6. Platform owner revenue model

The platform should be useful before charging. Keep basic public browsing, the Official Source Directory, Opportunity Radar discovery, reading public opportunity information, job-seeker registration and job applications free. Do not charge users to discover or apply for public jobs, scholarships, grants, tenders, youth programmes or government services. Do not take a percentage of a public grant, scholarship or government award. Revenue is earned from optional business value, not from promising employment.

### Public-free and business-paid policy

**Always free for the public:** browse public listings; use the official-source directory; read automatically discovered leads; search basic jobs and opportunities; register as a job seeker; apply for jobs; read safety guidance and report suspicious listings. External institutions may have their own lawful application or tender requirements, but EA Connection Hub does not add a discovery or application fee.

**Potentially paid for organisations and optional services:** clearly labelled featured vacancies; employer hiring packages; enhanced agency tools and team seats; premium business profiles; paid business advertising; vehicle-campaign facilitation; confirmed rental booking facilitation; sponsored content and disclosed partner referrals. Basic public visibility and early-stage access may remain free while the platform builds trust and demand.

**Commission rules:** never charge candidates for access to a vacancy or a guaranteed interview/job. Never charge a person to access a public scholarship, grant or government programme, and never deduct a share from a public award. Any commission must relate to a separately agreed commercial service (for example, a confirmed rental booking or completed vehicle advertising campaign), be disclosed before commitment, and be supported by written terms, cancellation/refund handling and country-specific legal/tax review. No fee or commission becomes active until payment and reconciliation workflows have been implemented and tested.

### Revenue streams to build and test

1. **Agency subscriptions:** optional monthly/annual tiers for enhanced agency profiles, multiple team seats, workflow tools and reporting. Basic agency listing may remain free during launch.
2. **Featured vacancies:** clearly labelled paid promotion with fixed duration and moderation; payment never buys verification or a guaranteed hire.
3. **Employer packages:** bundles for multiple vacancies, employer branding and recruitment workflow tools.
4. **Premium business profiles:** enhanced visibility and enquiry tools for approved businesses.
5. **Vehicle advertising campaign fees:** platform service fee or disclosed commission only after a real advertiser campaign and owner agreement exist.
6. **Rental lead / booking service fees:** only after a confirmed provider workflow, clear cancellation/refund rules and local legal review.
7. **Sponsored editorial and display advertising:** clearly labelled sponsored placements; advertising must not influence editorial coverage.
8. **Training / event partnerships:** disclosed referral or sponsorship income where a real partner contract exists.
9. **Optional verification services:** only if lawful, proportionate, transparent, and not marketed as a guarantee of honesty or employment.

### Revenue safeguards

- No fees for applying for a job as the default policy.
- Never charge candidates to unlock a job or promise employment.
- Show total price, currency, taxes (where applicable), duration, renewal and cancellation before purchase.
- No hidden deductions from workers, renters or vehicle owners.
- Publish refund, dispute and chargeback policies before accepting money.
- Clearly distinguish paid promotion from organic ranking.
- Do not sell personal data or candidate contact lists.
- Do not activate commissions until contracts, tax treatment, consumer protection and data protection obligations have been reviewed in each operating country.

### Revenue reporting for the owner

An owner-only finance dashboard should report gross sales, refunds, payment fees, taxes payable, net receipts, outstanding invoices, subscription status, advertising revenue, partner payouts and country/currency breakdowns. Never call gross sales “profit”. Reconcile every transaction against the payment provider and bank/mobile-money settlement records. Keep platform operating costs separate (hosting, AI usage, payment fees, support, moderation, marketing, legal/accounting and partner delivery).

No revenue forecast is guaranteed. Validate pricing with agencies and employers before setting final rates.

## 6A. Practical revenue engine and launch sequence

The revenue engine is a business-to-business model supported by free public discovery. The platform should first earn trust and attract useful supply; it should not depend on charging job seekers.

### The commercial funnel

1. **Attract public users:** free country pages, jobs, official-source links, Radar leads, learning content and safety information bring people to the platform.
2. **Convert organisations:** invite employers, recruitment agencies, businesses, vehicle providers and advertisers to create role-appropriate accounts.
3. **Help them receive value:** support real vacancy publishing, business enquiries, agency workflows and provider/advertiser introductions only when those features are implemented and moderated.
4. **Offer paid upgrades:** after the organisation has experienced value, offer optional visibility, workflow tools, team seats or service facilitation.
5. **Retain and measure:** provide clear performance summaries, renewals, support, refunds and cancellation; improve offers based on repeat use rather than pressure selling.

### Revenue offers to validate in order

| Priority | Offer | Who pays | Charging trigger |
|---|---|---|---|
| 1 | Employer hiring packages and featured vacancies | Direct employers | A moderated vacancy or hiring campaign is accepted for optional promotion |
| 2 | Premium business profiles and promoted placement | Approved businesses | Enhanced profile or sponsored visibility is activated |
| 3 | Recruitment agency team tools | Approved agencies | Agency chooses additional seats, workflow or multi-country tools |
| 4 | Vehicle advertising facilitation | Advertiser / campaign buyer | Signed campaign is delivered and evidence is reconciled |
| 5 | Rental facilitation | Provider or renter, as transparently agreed | Confirmed booking after cancellation, refund and dispute controls exist |
| 6 | Disclosed sponsorships and referrals | Sponsor / partner | A real sponsorship or referral agreement is active |

These are proposed offers, not active products or prices. Do not display invented price lists, fake customer counts, fabricated testimonials or income projections. Test willingness to pay with a small pilot group and publish a fee only after costs, taxes, currency, provider terms and consumer obligations are understood.

### First commercial pilot

- Recruit a small, manually reviewed group of legitimate employers, agencies and businesses across the launch countries.
- Ask each organisation what problem it needs solved and what outcome it would pay for; do not promise applicants, sales or bookings.
- Start with one clearly scoped, fixed-duration pilot offer. Explain inclusions, exclusions, start/end dates, currency, taxes, cancellation and refund terms before payment.
- Record enquiries, qualified organisations, published listings, response times, paid conversions, refunds, repeat use and support issues.
- Continue only if the pilot delivers measurable value and can be operated safely. Keep basic public access free throughout.

### Owner dashboard metrics

Track these separately by country, division and currency:
- **Audience:** visits, returning visitors, country/category searches and source-directory clicks.
- **Supply:** approved active employers, agencies, businesses, vehicles and opportunities.
- **Trust:** source freshness, moderation time, reports, rejected listings, expired leads and complaints.
- **Engagement:** enquiry-to-response rate, applications submitted, employer responses and completed service requests.
- **Sales:** qualified business leads, proposals, paid conversion, recurring revenue, average revenue per paying organisation and renewal rate.
- **Cash health:** gross receipts, payment fees, taxes, refunds, chargebacks, provider payouts, operating costs and net operating result.

Do not confuse visits, registrations, gross sales or pending payments with profit. Measure actual settled receipts and deduct refunds, taxes, fees, payouts and operating costs.

### What must exist before charging

A real listing or service workflow, clear terms, support and complaints route, verified business identity where required, transparent fee disclosure, cancellation/refund process, country-specific legal/tax review, payment provider onboarding, server-verified payment notifications, receipts, reconciliation and owner-only financial records. Until these are tested end to end, use enquiry and pilot-interest collection—not checkout or claims that payments are active.

## 7. Payments and finance

Do not hard-code a payment provider or collect card/mobile-money credentials directly. Evaluate providers for each launch country, supported currencies, settlement account eligibility, fees, refunds, recurring billing, webhooks, dispute handling and tax receipts. A payment is complete only after a trusted server verifies the provider's signed webhook. Use idempotency keys, immutable transaction records and reconciliation. Never trust a browser success redirect as proof of payment.

Keep payment integration disabled until the business has completed provider onboarding and the required legal, tax and financial checks. Do not store card numbers, PINs, mobile-money PINs or payment secrets in Firestore.

## 8. Security and data architecture

Preserve the current deny-by-default Firestore posture and passing rules tests. Implement each collection only with a written schema, owner/role access matrix, rules tests and abuse cases before deployment.

Core collections to design and validate:
- users, roleRequests, organisations, organisationMembers
- agencyProfiles, agencyMandates, agencyTeamMembers
- jobs, talentProfiles, privateProfiles, applications
- vehicles, rentalEnquiries, vehicleCampaigns
- businesses, opportunities, newsArticles
- reports, moderationCases, verificationReviews
- conversations, notifications, auditEvents
- plans, subscriptions, invoices, paymentEvents, refunds, payouts

Sensitive identity evidence and payment information must not be stored in public listing documents. Administrative authority must come from trusted server-side custom claims or a secure admin service, never a client-set field. Enforce least privilege, schema validation, ownership checks, rate limits and audit logs. Test both allowed and denied cases. Keep production data private until the rules and workflows are reviewed and deployed intentionally.

## 9. Operational and legal readiness

Before accepting real users or payments:
- Identify the legal business/operator and responsible contact.
- Review applicable company, recruitment, employment-agency, consumer-protection, advertising, tax, payments and data-protection rules in each launch country.
- Establish privacy, retention, deletion, cookies, terms, refund, complaints, moderation and incident-response policies.
- Determine whether agency verification/licensing evidence is required in each country and how it will be checked.
- Establish advertiser, employer, agency, vehicle-provider and editorial agreements.
- Provide a safety reporting and urgent escalation process.
- Make no claim of government approval, certification or partnership unless documented.

This blueprint is not legal advice; obtain qualified local review before launch.

## 10. Delivery sequence and release gates

### Stage A — safe foundation
Repository inventory, product requirements, role matrix, schemas, test plan, environment/secrets inventory, privacy and terms review. Preserve existing Firebase project and passing tests.

### Stage B — usable public discovery
Real listing collections and public search pages with empty states; admin/moderator publishing workflow; source and expiry fields; country/category/location filters. Launch only with genuinely approved listings.

### Stage C — accounts and workspaces
Complete account lifecycle, role approval, worker/employer/agency/business/provider dashboards, profile editing, notifications and account controls. Validate in emulator and test accounts.

### Stage D — core transactions
Applications, employer review, agency mandates, rental enquiries, campaign workflow, business enquiries and reporting. Each workflow gets rules tests, audit trail and user confirmation.

### Stage E — AI assistant
Secure server-side AI endpoint, approved knowledge base, public listing search, role-aware access, rate limits, cost monitoring and safety tests. No API secret in client code.

### Stage F — income and payments
Pricing experiments, provider onboarding, checkout, verified webhooks, invoices, refunds, reconciliation and owner-only finance dashboard. Activate only after compliance and provider checks.

### Stage G — regional launch readiness
Performance, mobile accessibility, security review, backups, incident response, support operations, localised content, analytics with privacy controls, search indexing and controlled pilot in the first country before expanding.

### Release rule
A feature is “live” only after implementation, automated tests, security review, deployment and an end-to-end test in the live environment. Otherwise label it “planned”, “in testing” or “coming soon”. Never convert a successful GitHub deployment into a claim that the business workflow itself works.
