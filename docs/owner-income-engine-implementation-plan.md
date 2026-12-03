# EA Connection Hub — Owner Income Engine Implementation Plan

**Owner objective:** Build a sustainable, measurable business around EA Connection Hub.
**Commercial principle:** Keep public opportunity discovery free. Earn from optional, genuine value delivered to organisations and commercial partners.
**Status:** Implementation plan only. It does not mean subscriptions, checkout, commissions or revenue are currently active.

## 1. What the platform is selling

EA Connection Hub is not selling access to hope. It is building tools and services that help organisations reach relevant people, manage work and connect with customers or providers.

The paying customer should be an organisation or commercial partner receiving a defined business benefit—not a job seeker trying to find work or a person seeking a public grant.

## 2. Revenue portfolio

| Revenue product | Customer | What they receive | When it can be sold |
|---|---|---|---|
| Employer Hiring Plans | Employers | Vacancy management, team seats, employer profile and hiring workflow tools | After vacancy submission, moderation and employer workspace are working |
| Featured Vacancy Promotion | Employers | Clearly labelled, time-limited additional visibility | After publishing, moderation, payment, expiry and refund handling work |
| Recruitment Agency Workspace Plans | Approved agencies | Team seats, mandate-scoped vacancy workflows and reporting | After agency approval, employer mandate controls and agency workspace work |
| Business Pro Profiles | Approved businesses | Enhanced profile, product/service catalogue and enquiry tools | After business approval, profile editing and enquiry handling work |
| Dealer Plans | Approved dealers | Inventory tools, storefront, bulk updates and enquiry management | After seller onboarding, vehicle moderation and private enquiries work |
| Mobility Provider Plans | Approved providers | Fleet management, availability, quote and enquiry tools | After provider checks, availability and enquiry-response workflows work |
| Fleet Media Campaign Services | Advertisers and agencies | Campaign planning, eligible fleet matching, evidence and reporting | After advertiser review, owner opt-in, agreements and campaign evidence work |
| Corporate Mobility Facilitation | Companies, NGOs and institutions | Structured transport requests and provider quotations | After quote comparison, provider acceptance, cancellation and complaint processes work |
| Sponsored content and display advertising | Sponsors and advertisers | Clearly labelled advertising placements | After ad policy, placement controls, reporting and invoicing work |
| Partner referrals | Licensed service partners | Qualified, consent-based referrals | After written partner agreement, disclosure, consent and local legal review |

These are product candidates, not current offers. No price is approved by this plan.

## 3. Keep free — permanently as a platform policy

- Browsing public job vacancies and basic public listings.
- Job-seeker registration and applying for jobs through the platform.
- Reading official-source directory entries and Opportunity Radar discovery leads.
- Accessing public scholarship, grant, tender, training and government-programme information.
- Safety information and reporting suspicious content.

Never charge a person to unlock a public job, obtain an interview, access a scholarship or grant, or receive a government opportunity. Never deduct a percentage of a public award. Never sell personal or candidate data.

## 4. The income engine: from audience to sustainable revenue

1. **Attract:** useful, accurate, free regional discovery and information.
2. **Build supply:** invite real employers, agencies, businesses, dealers and providers; review them properly.
3. **Create outcomes:** make a real workflow useful before asking for payment.
4. **Offer upgrades:** explain the paid benefit, exact price, duration, currency and cancellation terms.
5. **Collect safely:** use an approved payment provider and server-verified payment confirmation.
6. **Deliver and support:** provide the service purchased, issue receipts, handle complaints and refunds.
7. **Retain:** measure customer satisfaction and repeat value; do not use hidden renewals or pressure tactics.

The platform earns when it delivers an agreed service. Registration, page views, clicks, enquiries and pending payments are not revenue.

## 5. Recommended commercial launch order

### First: business customers with clear, measurable needs
Interview employers, recruitment agencies and local businesses. Validate which workflow wastes their time or limits their reach. Select one paid pilot only after the underlying feature works.

### Second: dealer and provider tools
After vehicle seller and provider workflows work, test subscriptions for inventory management, business profiles, enquiry inboxes and team seats.

### Third: Fleet Media
Pilot with a real advertiser and consenting vehicle owners. Use a written campaign agreement and evidence-based delivery report. Charge only for the service actually agreed and delivered.

### Fourth: sponsorship and advertising
Introduce clearly labelled placements without disguising ads as organic recommendations or allowing sponsors to influence editorial decisions.

## 6. Price discovery — no invented price list

Before publishing prices:
- Interview at least a small pilot group of prospective customers in more than one target market.
- Compare local alternatives and what they actually include.
- Calculate hosting, support, moderation, payment, tax, sales and partner-delivery costs.
- Test willingness to pay with a clearly scoped pilot.
- Choose country/currency-specific prices and show taxes and renewal terms where applicable.
- Review pricing after measuring actual service costs and customer retention.

Do not publish placeholder prices or claim guaranteed leads, hires, bookings, sales, impressions or income.

## 7. Owner-only finance and business dashboard

Build this after the first real commercial workflow and payment provider are selected. It must be private to authorised administrators and never expose financial records to ordinary members.

Required views:
- Gross settled receipts by product, country, currency and period.
- Refunds, chargebacks and payment-provider fees.
- Taxes collected/payable and invoicing status.
- Net receipts after refunds, fees and taxes.
- Partner/provider payouts and amounts owed.
- Operating costs: hosting, AI usage, payment fees, marketing, moderation, support, legal/accounting and other costs.
- Subscription status, renewals, cancellations and failed payments.
- Revenue by recurring subscription, one-off promotion, campaign service, advertising and referrals.
- Reconciliation status against payment provider and bank/mobile-money settlement.
- Profit/loss view only when all relevant costs and accounting treatment are captured.

**Accounting language:** gross receipts are not profit. Pending transactions are not settled revenue. Tax collected is not owner income. Partner funds held for payout are not platform earnings.

## 8. Payment and commercial safety gate

No live checkout until all are ready:
1. Legal operator and business bank/settlement account confirmed.
2. Payment provider approves the business and supported countries/currencies.
3. Country-specific legal, tax, invoicing and consumer requirements reviewed.
4. Written pricing, service scope, cancellation, refund, renewal and dispute terms published.
5. Server-side payment initiation and signed webhook verification implemented.
6. Idempotency prevents duplicate charges or credits.
7. Immutable payment, refund and payout events are recorded.
8. Reconciliation and owner-only reporting are tested.
9. Support can resolve failed payments, chargebacks and complaints.
10. Positive and negative security tests pass.

Do not collect card details, mobile-money PINs, passwords or one-time codes in platform forms. Do not trust a browser redirect as proof of payment. Do not enable escrow or hold third-party funds without the required legal authorisation and specialist review.

## 9. Owner performance scorecard

Review monthly, with actuals separate from targets:
- Number of active paying organisations.
- Revenue by product, country and currency.
- Recurring revenue and renewal rate.
- Average revenue per paying organisation.
- Customer acquisition cost where reliably measured.
- Gross margin by product after direct delivery costs.
- Refund, chargeback and complaint rate.
- Service delivery time and customer satisfaction.
- Partner payout accuracy and settlement delays.
- Operating expenses and net operating result.

A healthy business is not measured by traffic alone. It is measured by repeat customers, useful outcomes, controlled costs, responsible operations and cash actually received.

## 10. Immediate next steps

1. Preserve current Firebase rules and authentication.
2. Finish the platform-wide reality and account/organisation audit.
3. Design the owner/admin permission model and organisation approval process.
4. Select one first complete commercial workflow with prospective customers.
5. Build and test that workflow end-to-end.
6. Pilot manually with clear terms and human support before automating charges.
7. Add payment integration and the owner finance dashboard only after the payment safety gate is met.

## Owner commitment

The goal is to make EA Connection Hub a business that can earn from real value across the region—not a site that displays payment buttons without a service behind them. Protect the public, protect the owner, account for every shilling and every other currency, and scale only what can be delivered reliably.
