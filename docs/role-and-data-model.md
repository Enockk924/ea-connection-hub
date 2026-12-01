# EA Connection Hub — role and data model baseline

This document defines the minimum data contract for implementing account permissions. It is a development specification, not a statement that these workflows are live.

## Security principles

- Public visitors may read only records explicitly approved for publication.
- A signed-in account may read or change only records it owns or is explicitly authorized to manage.
- A user's chosen account type is a request, not proof of authority.
- Admin and verification privileges must be granted by a trusted server-side Firebase custom claim or an admin-controlled record. Browser code must never grant itself privileged status.
- New listings enter moderation as private/pending review. Only trusted moderators can publish them.
- Keep identity/contact details separate from public-facing profiles.
- Deny all unlisted collections and fields by default.
- Never store passwords, payment-card data, government identity numbers, or sensitive verification documents in public listing documents.

## Account lifecycle

### `users/{uid}` — private account profile

Minimum fields:
- `uid`: Firebase Authentication UID; must equal the document ID.
- `displayName`: user-facing name.
- `country`: one of KE, UG, TZ, RW, BI, SS.
- `role`: assigned account role; not user-editable after account creation.
- `accountStatus`: pending, active, suspended.
- `createdAt`, `updatedAt`: server timestamps.

Only the account owner and trusted admins may read this document. Owners may edit approved profile fields only; role, account status, verification flags and moderation fields are protected.

### `roleRequests/{uid}`

A user may request an account type such as employer, recruitmentAgency, jobSeeker, vehicleOwner, advertiser or business. A request is pending until reviewed. A request does not itself grant permissions.

### Trusted roles

- `admin`: trusted platform administrator.
- `moderator`: trusted reviewer with limited moderation permissions, to be implemented separately.
- `jobSeeker`: may manage own talent profile and submit applications.
- `employer`: may manage own organisation and job listings after approval.
- `recruitmentAgency`: may manage agency listings and approved client mandates after approval.
- `vehicleOwner`: may manage own vehicle listings after approval.
- `advertiser`: may manage own brand/campaign requests after approval.
- `business`: may manage own business profile and marketplace listings after approval.
- `customer`: may submit and manage own rental enquiries.

Role approval must be performed by a trusted admin process, never by a client-side form.

## Listing collections

All public listing records use:
- `ownerUid`: authenticated owner UID.
- `status`: draft, pendingReview, published, rejected, archived.
- `visibility`: private or public.
- `createdAt`, `updatedAt`: timestamps.

The public may read only records where status is published and visibility is public. Owners may read their own records. Owners may create private/pendingReview records and edit their own non-published records. Only trusted moderators/admins may publish or change moderation fields.

Collections:
- `jobs/{jobId}`: employer/agency-owned vacancy; include country, location, title, description, employmentType, applicationDeadline and optional organisation reference.
- `talentProfiles/{uid}`: worker-controlled professional summary; public fields only. Private contact details must be stored separately.
- `vehicles/{vehicleId}`: vehicle-owner/rental-provider listing; include country, location, vehicleType, make/model, availability and pricing terms.
- `vehicleCampaigns/{campaignId}`: advertiser campaign brief and status; never publish unverified campaign claims.
- `businesses/{businessId}`: business-owned public profile and service categories.
- `opportunities/{opportunityId}`: reviewed tenders, scholarships, training and funding listings.
- `newsArticles/{articleId}`: editorial content; creation and publication restricted to trusted editorial/admin roles.

## Private workflow collections

- `applications/{applicationId}`: applicantUid, jobId, status and timestamps. Applicant may read own application; job owner and trusted admins may read relevant applications. Applicant may create an application only for an open published job and may not set review decisions.
- `rentalEnquiries/{enquiryId}`: requesterUid, vehicleId, requested dates, message and status. Requester, vehicle owner and trusted admins may read relevant enquiries. Requester may create an enquiry only for a published vehicle and may not set owner/admin decisions.
- `reports/{reportId}`: reporterUid, targetType, targetId, reason, status and timestamps. Reporter may submit and see own report; only trusted moderators/admins may review it.
- `privateProfiles/{uid}`: contact and private account details, readable only by owner and specifically authorized trusted processes.
- `organizations/{organizationId}` and `organizationMembers/{membershipId}`: agency/company ownership and explicit memberships. Agency access to a client's vacancies requires an approved mandate or membership; agency role alone must not grant access to every employer's data.

## Implementation gates

1. Finalize field schemas and role approval flow.
2. Implement Firestore rules using these schemas.
3. Add positive and negative emulator tests for every role and collection.
4. Run tests in GitHub Actions and inspect the successful test step.
5. Review data minimization, ownership, cross-user access and moderation transitions.
6. Only then consider deploying rules to Firebase. The live database must remain deny-all until this release gate is met.
7. Build and test the user interface against the same field contracts before enabling each workflow.

## Current limitation

The repository currently has a working automated test harness and a conservative rules baseline. The role-specific create/update workflows described above are not yet enabled. The Firebase live database remains locked.