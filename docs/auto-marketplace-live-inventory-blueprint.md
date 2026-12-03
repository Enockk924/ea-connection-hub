# EA Auto Marketplace — live inventory and commercial model

**Purpose:** Extend EA Connection Hub into a regional vehicle discovery and commerce network, connected to but distinct from vehicle rental and fleet advertising.

## Product divisions
1. **EA Auto Marketplace:** new and used cars, SUVs, pickups, vans, buses, trucks and motorcycles where supported; dealer storefronts; private sellers; latest arrivals; search, filters, compare, saved vehicles, buyer enquiries.
2. **EA Mobility & Car Hire:** self-drive, chauffeur, airport transfer, corporate, NGO, event and long-term rental services.
3. **EA Fleet Media / Brand on Wheels:** advertiser campaign briefs, vehicle-owner opt-in, approved branding partners, campaign evidence and reporting.
4. **EA Fleet Business Workspace:** dealer/fleet inventory, availability, enquiries, quotes, maintenance blocks, team access and campaign participation.

## Always-current inventory strategy
A 24/7 marketplace must be powered by reliable, permissioned data feeds and active sellers—not copied pages or invented sample vehicles.

### First-party inventory
Approved dealers and private sellers create/update their own inventory through a future seller workspace. New arrivals, price changes, sold/withdrawn status and listing expiry update the public catalogue. Firestore realtime listeners update an open marketplace page when approved records change.

### Dealer feed integrations
Build an integration gateway for dealer-authorised CSV, XML or API feeds. Each partner must grant written permission and define field mapping, sync frequency, attribution, image rights, deletion/withdrawal handling, rate limits and contact routing. Start with pilot dealers and test feed freshness before showing a last-synced label. Never scrape competitor marketplaces or republish their images/data without permission.

### Feed health and freshness
Store partner source, last successful sync, last attempted sync, record count, error status and sync frequency in private operational records. Detect stale feeds, missing price/currency, duplicate stock IDs and sold vehicles. Mark stale stock clearly or unpublish after a partner-agreed threshold. Never claim every regional dealer is covered.

### Listing lifecycle
draft -> pendingReview -> published -> sold/withdrawn/expired/rejected.
Only a trusted moderation process may publish or change sensitive lifecycle states. Re-check seller status, ownership/authority, required documents and listing accuracy. Public listings show seller identity/status, location, price/currency, condition, mileage, specs, listing date and last updated date where available. Do not expose private documents or exact sensitive locations.

## Buyer experience
- Search make/model, budget, year, mileage, body type, fuel, transmission, condition and location.
- Country and city filters; currency shown explicitly.
- New arrivals and recently price-updated inventory.
- Compare shortlist, save favourites and alerts for matching new stock.
- Dealer storefronts with inventory and contact methods.
- Buyer enquiries routed privately to the seller.
- Clear safety guidance: verify seller and documents, inspect independently, and use safe payment/transfer arrangements.

## Dealer and seller value
- Storefront and stock management.
- Bulk import and authorised feed sync.
- New-arrival notifications and buyer leads.
- Lead inbox and response metrics.
- Inventory ageing, price changes and sold-stock controls.
- Optional paid promotion, clearly labelled and never confused with organic ranking.

## Investor-grade revenue
- Dealer subscription tiers based on inventory/workspace tools, not pay-to-verify.
- Clearly labelled promoted vehicles and dealer storefront sponsorship.
- Qualified lead tools and enterprise dealer integrations.
- Fleet/rental provider subscriptions and disclosed booking facilitation fees.
- Fleet advertising campaign management and reporting fees.
- Disclosed partnerships with inspection, insurance, financing and logistics providers only after compliance and consumer safeguards are validated.

Never sell user personal data, sell verification badges, guarantee a sale or loan approval, or disguise paid placement. Any financing or insurance referral must disclose provider, eligibility, fees/commission and that approval is determined by the licensed provider.

## Security and compliance gates
- Separate vehicle sale listings from rental listings with an explicit listingPurpose or transactionType.
- Public reads only for approved published records; all seller writes remain disabled until secure role, ownership and moderation flows are tested.
- Server-authoritative dealer/provider verification and audit history.
- Keep identity, registration, ownership and inspection evidence private with restricted access and retention controls.
- Country-specific review of vehicle transfer, consumer protection, advertising, privacy, financing, import and tax requirements.
- Do not hold purchase money or offer escrow until licensed legal/payment arrangements and dispute/refund controls are in place.

## Rollout
**1. Discovery storefront:** live listener for approved sale records; filters and latest-arrival sorting; honest empty state until genuine stock is published.
**2. Seller onboarding:** dealer/private seller profiles, verification queue, listing drafts and moderation.
**3. Dealer inventory operations:** stock updates, sold/withdrawn workflow, bulk import and feed health.
**4. Buyer engagement:** enquiries, saved vehicles, new-arrival alerts and dealer lead inbox.
**5. Commercial layer:** clearly labelled promotions, dealer subscriptions, enterprise integrations and vetted service partnerships.
**6. Regional expansion:** onboard partners country-by-country based on verified feed coverage and local legal readiness.

## Current implementation status
The public Auto Marketplace page reads only records already published in the existing vehicles collection and listens for real-time changes. It displays sale listings only when a record explicitly has listingPurpose, transactionType or purpose set to a sale value. Existing vehicle records without this field are not misrepresented as cars for sale. Seller publishing, dealer feeds, automatic imports, buyer enquiries, alerts and payments are not activated by this page. Existing Firestore rules remain unchanged and conservative.

## Commercial launch plan — earn from business value

The marketplace should not depend on charging ordinary buyers to browse. Monetisation is designed around businesses that receive measurable operational value.

### Free access that builds marketplace demand
- Public vehicle discovery, search and comparison remain free.
- Basic buyer accounts, saved shortlist and basic enquiry access should remain free at launch, subject to spam controls.
- Basic seller onboarding and a limited number of standard listings can be free during the pilot to attract genuine inventory. Any limits and expiry rules must be clear before submission.

### Seller and dealer revenue
- **Starter:** free or pilot-limited listings for private sellers and small dealers.
- **Dealer Pro:** paid monthly or annual plan for larger stock limits, dealer storefront, stock-management tools, enquiry inbox, listing analytics and team access.
- **Dealer Enterprise:** negotiated pricing for multi-branch groups, bulk inventory imports, authorised CSV/XML/API feeds, service-level support and reporting.
- **Promoted vehicle:** optional paid placement with a visible "Promoted" label; paid placement must never be presented as organic ranking or verification.
- **Dealer lead tools:** paid workflow features such as enquiry assignment, response tracking, export and CRM integrations. Do not sell personal data or guarantee lead quality or sales.

Actual prices should be set only after interviews with dealers in the first launch market, competitor review, payment-cost analysis and a pilot measuring willingness to pay. Do not publish placeholder prices as if they were approved offers.

### Buyer trust and conversion
- Free comparison of up to three listings, with price, year, condition, mileage, transmission, fuel, body type and location where supplied.
- Clear listing date, last updated date, seller type and verification status; never imply that a platform account proves vehicle ownership.
- Enquiry routing must be consent-based, rate-limited and private. Seller contact details must not be exposed in public inventory documents.
- Provide reporting, block/report controls and a clear route to flag sold, duplicate, misleading or suspicious listings.

### Revenue and operating metrics
Track real results before presenting an investor case: active approved inventory by country; number of active dealers; listing freshness; dealer plan conversion; paid promotion revenue; qualified enquiries; seller response time; buyer return rate; listing-to-enquiry conversion; inventory sold/withdrawn update speed; feed uptime; refunds and complaint rates. Separate actual metrics from targets and projections.

### Payment readiness gate
Do not accept listing, subscription, promotion or transaction payments until the platform has published clear terms, refund/cancellation rules, tax and invoicing treatment, payment-provider approval, webhook signature validation, idempotent payment records, fraud controls and a support/dispute process. Do not hold vehicle purchase funds or provide escrow unless a properly licensed provider and legal review support that model. Vehicle sale proceeds should pass directly between buyer and seller using independently verified safe arrangements unless a compliant payment arrangement is later established.

### Rollout sequence
1. Dealer/private seller interviews and a small verified pilot cohort.
2. Secure seller onboarding, private draft listings, document review and admin-only publishing.
3. Public discovery, search, filters and free comparison.
4. Private buyer enquiries, seller inbox and sold/withdrawn updates.
5. Dealer subscriptions, promoted listings and invoices after pilot validation.
6. Authorised inventory feeds and enterprise reporting.
7. Optional licensed inspection, insurance and finance referral partnerships with transparent disclosures.
