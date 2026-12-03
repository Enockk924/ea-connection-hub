# EA Mobility & Fleet Media Network
## Product, operations, trust and phased delivery blueprint

**Product family:** EA Connection Hub
**Regional scope:** Kenya (KE), Uganda (UG), Tanzania (TZ), Rwanda (RW), Burundi (BI), South Sudan (SS)
**Positioning:** A regional commercial network for vehicle hire, corporate mobility, fleet services and measurable vehicle-branding campaigns.

This blueprint extends the existing EA Connection Hub role and data model. It does not claim that any planned workflow is already live.

## 1. Product architecture
Build two connected public divisions on shared accounts, organisations, country/location data, verification, moderation, reporting and support foundations.

### A. EA Mobility & Car Hire Network
- Self-drive rentals; chauffeur-driven and executive transport.
- SUVs, 4x4s, family vehicles, vans, minibuses, buses, pickups, commercial vehicles and trucks.
- Airport transfers, staff transport, field-operation transport, event transport and long-term corporate rentals.
- Customers: individuals, companies, NGOs, hotels, tour operators and event organisers.

### B. EA Fleet Media — Brand on Wheels
A campaign marketplace connecting advertisers and agencies with eligible vehicle owners, rental operators and fleet operators. Campaign briefs must specify creative, vehicle eligibility, operating area, dates, installation/removal responsibilities, compensation, insurance implications and evidence requirements.

### C. Shared Fleet Business Workspace
An eventual provider workspace for vehicles, fleet availability, maintenance blocks, rental and corporate quote enquiries, campaign invitations, history, documents and staff memberships. A vehicle may participate in rental and advertising programmes only where its owner explicitly opts in and scheduling, safety, contract and insurance conditions are met.

## 2. User groups and permissions
- Customer: browse public vehicles and submit private enquiries.
- Vehicle owner: request provider status; manage only their own vehicles after approval.
- Rental provider/fleet operator: manage organisation-owned fleet and authorised staff.
- Corporate customer: request quotations and manage its own transport enquiries.
- Advertiser/brand: submit campaign briefs and view only its own campaign records.
- Advertising agency: manage campaigns only for clients with explicit, scoped mandates.
- Branding/installation partner: receive and manage only assigned installation work.
- Moderator: review listings, campaigns and reports within assigned permissions.
- Administrator: approve roles and organisations, manage moderation and exceptional operations.

A role request is not proof of identity, vehicle ownership, company registration, insurance or legal authority. Verification must be a separate, auditable decision. No browser form may grant privileged roles or publish records.

## 3. Core workflows
### Vehicle provider onboarding
1. User creates an account and requests vehicle-owner/provider access.
2. Platform collects the minimum required organisation and contact details privately.
3. Reviewer checks identity, business/ownership authority and relevant vehicle documents using a documented checklist.
4. Reviewer records outcome, reviewer, date, scope and expiry/recheck date.
5. Approved provider creates private vehicle drafts; each listing is reviewed before publication.
Never expose identity documents, registration documents, private phone numbers or sensitive storage locations in public listings.

### Vehicle listing and rental enquiry
1. Provider creates a vehicle draft with country, service area, vehicle class, capacity, transmission, pricing basis, terms and availability.
2. Provider confirms legal availability for the advertised use and appropriate insurance/permissions.
3. Reviewer checks and publishes an approved listing.
4. Customer filters by country, location, dates, vehicle class and service type.
5. Customer submits a private enquiry; this is not a confirmed booking.
6. Provider responds with availability, full quotation, deposit/cancellation terms and conditions.
7. Booking is confirmed only after explicit provider acceptance and customer confirmation.
8. Completion, cancellation, complaint and refund events are recorded.
Do not display an enquiry as a confirmed reservation. Do not promise availability until provider confirmation. Payment integration comes only after secure booking, refund and dispute processes are ready.

### Corporate mobility request
Companies, NGOs, hotels and event organisers submit service area, dates, vehicle classes, passenger/cargo needs, service hours, driver requirement, accessibility/safety needs and contact method. Approved providers submit quotations. The requester compares quotations and selects a provider. Support one-off transfers, staff transport, field operations, airport pickups, event transport and recurring contracts. Cross-border services are offered only where permits, insurance and legal authority are confirmed.

### Fleet advertising campaign
1. Advertiser creates a campaign brief: objective, countries/cities, audience, dates, vehicle types, quantity, creative format, budget and reporting needs.
2. Platform checks campaign content and advertiser identity/authority.
3. Eligible providers/fleet owners see the opportunity and apply voluntarily.
4. Owner reviews compensation, schedule, creative, installation/removal and vehicle-use conditions before accepting.
5. Campaign and each participating vehicle are approved before installation.
6. Approved installer records installation evidence and campaign start.
7. Periodic evidence and inspections are logged during the campaign.
8. Campaign closes with removal/continuation confirmation and a report.
Evidence may include dated photos, vehicle/campaign identifiers, installation checks, active dates and inspection records. Avoid continuous location tracking by default. Any location/telematics data requires clear purpose, explicit authority, minimisation, retention limits and access controls.
Reports distinguish confirmed participating vehicles, verified installation and active dates, completed inspections, estimated reach (only with a disclosed defensible methodology), and actual engagement/conversions (only where measured). Never equate vehicle count with impressions or promise sales.

## 4. Commercial features
- Corporate accounts with multiple authorised users.
- Quote requests and comparison records.
- Fleet availability calendars and maintenance blocks.
- Recurring transport request templates.
- Multi-vehicle campaign briefs and provider matching.
- Campaign coverage by country/city.
- Branding/installation partner directory.
- Campaign evidence and client reporting.
- Fair, reviewable provider performance records.
- Mobile-first, low-bandwidth forms and local currency display; do not assume one regional currency.

## 5. Revenue model — only after service quality is proven
Potential income: transparent provider subscriptions for fleet tools; optional labelled featured fleet placement; disclosed corporate booking/facilitation fees; campaign management fees or advertiser subscriptions; disclosed branding/installation referrals; labelled advertising and sponsorship.
Do not charge job seekers to browse/apply for jobs or people to access public scholarships, grants or tenders. Never sell candidate/customer personal data. No payment guarantees a rental, campaign, customer, advertising reach or income. Publish cancellation, refund, dispute, tax and fee terms before accepting money.

## 6. Trust, safety, privacy and compliance gates
Define country-specific checks for business identity, vehicle ownership/authority, registration, inspection, insurance, driver licensing and commercial permits. Verify legal requirements per country and service category. Obtain explicit owner consent for advertising and image publication. Define campaign content restrictions. Provide reporting, complaints, incident escalation and suspension processes. Separate private contact/verification records from public listing data. Use least-privilege memberships and audit trails. Establish retention/deletion schedules. Review transport, advertising, consumer, privacy, tax and payment obligations before launch in each country.
A verification badge must state exactly what was checked, by whom, when and when it expires; it is not a blanket safety or quality guarantee.

## 7. Proposed data contracts — design only, not live permissions
Use existing shared conventions: owner UID, organisation ID, country enum KE/UG/TZ/RW/BI/SS, location label, status, visibility, timestamps and moderation metadata.
Potential future records: vehicles; rentalEnquiries; mobilityRequests; mobilityQuotes; vehicleCampaigns; campaignApplications; campaignParticipants; campaignEvidence; fleetAvailability; providerVerifications; organisationMemberships.
All fields, validation, indexes, retention and access rules must be finalised before use. Keep private phone numbers, identity/vehicle documents, precise home/storage locations, private quotations and campaign evidence out of public listings.

## 8. Technical release gates
The repository currently has a conservative Firestore rules baseline. These collection names and workflows are proposals, not permission to enable client writes.
For each workflow: finalise schema and threat model; implement server-authoritative role, ownership, membership and status transitions; add positive and negative emulator tests for all roles; test cross-user and cross-organisation denial; test publication, expiry, cancellation, revocation and audit events; run GitHub Actions and inspect successful logs; review privacy, accessibility, abuse handling and country-specific readiness; deploy only after all gates pass.
Keep deny-by-default rules until safeguards and tests are ready. Never weaken rules merely to make a front-end form work.

## 9. Phased delivery
**Phase 1 — Public product foundation:** dedicated Mobility & Car Hire and Fleet Media landing pages; clear categories, customer groups, provider value and live/planned labels; enquiry routes only where a real tested submission workflow exists.
**Phase 2 — Provider trust and fleet inventory:** provider onboarding and verification queue; vehicle drafts and document checks; moderated publishing; public-safe fleet search.
**Phase 3 — Rental and corporate mobility:** private rental enquiries; provider response and quotations; corporate transport briefs and multi-provider quotations; confirmation, cancellation and complaint handling.
**Phase 4 — Fleet advertising:** advertiser onboarding and campaign briefs; owner opt-in, provider matching and applications; installation, inspection and removal evidence; honest campaign reporting.
**Phase 5 — Commercial operations:** provider tools, subscriptions and transparent fees; secure payments/refunds after legal and operational review; regional expansion based on verified coverage and support capacity.

## 10. Launch principles and success measures
Launch city-by-city and category-by-category inside the six-country architecture; do not claim coverage where no verified providers exist. Measure approved active providers, accurate listings, response time, quote completion, completed bookings, complaint resolution, campaign evidence completeness and repeat corporate use.
**North star:** make it easier for a legitimate customer to find a suitable provider, and easier for a legitimate fleet owner to win and deliver work—with clear terms, consent, evidence and accountability.

**Current status:** blueprint only. No rental booking, fleet-management, campaign matching, verification or payment workflow is activated by this document.