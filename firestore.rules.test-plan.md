# Firestore security rules test plan

Status: preparation only. These tests have not yet been run against the Firebase Emulator or the production database. The current Firebase console rules remain deny-all.

## Before testing

1. Keep the deployed Firestore rules as `allow read, write: if false;`.
2. Use the Firebase Local Emulator Suite and the Firebase Rules Unit Testing library in a local test environment.
3. Load the proposed `firestore.rules` file into the Firestore emulator only. Do not publish it to the live database for testing.
4. Use emulator-only sample records with fictional data.

## Test fixtures

Create fictional records in the emulator:

- `jobs/public-job`: `status: "published"`, `visibility: "public"`
- `jobs/draft-job`: `status: "draft"`, `visibility: "public"`
- `talentProfiles/public-profile`: `status: "published"`, `publicProfile: true`
- `talentProfiles/private-profile`: `status: "published"`, `publicProfile: false`
- `users/user-a` and `users/user-b`
- `applications/app-a`: `applicantUid: "user-a"`
- `rentalEnquiries/enquiry-a`: `requesterUid: "user-a"`

Use three auth contexts: unauthenticated visitor, signed-in ordinary user A, and signed-in ordinary user B. Also test an admin context only when a trusted custom claim is supplied by the emulator test harness.

## Required expected results

| Test | Expected result |
|---|---|
| Visitor reads a published, public job | Allow |
| Visitor reads a draft or non-public job | Deny |
| Visitor reads a published public talent profile | Allow |
| Visitor reads a private talent profile | Deny |
| User A reads their own user document | Allow |
| User A reads user B's document | Deny |
| User A reads an application where applicantUid is user A | Allow |
| User B reads that application | Deny |
| User A reads a rental enquiry where requesterUid is user A | Allow |
| User B reads that rental enquiry | Deny |
| Ordinary signed-in user creates or edits a job | Deny |
| Ordinary signed-in user creates or edits an application | Deny |
| Ordinary signed-in user writes a user document | Deny |
| Visitor or ordinary user reads/writes reports | Deny |
| Unlisted collection read or write | Deny |
| Admin with trusted `admin: true` claim accesses managed records | Allow, subject to the matching rule |

## Important query behaviour

Firestore Security Rules are not filters. Public collection queries must include constraints that prove every possible result satisfies the rule, such as `status == "published"` and `visibility == "public"`. Talent-profile queries must constrain `status == "published"` and `publicProfile == true`. Application and rental-enquiry queries must constrain their owner UID fields.

## Known limits before production

- The current rules intentionally reserve all writes for trusted admins. Ordinary users cannot yet publish listings, apply for jobs, or submit rental enquiries.
- Admin access depends on a trusted server setting custom claims. No browser page may grant itself an admin claim.
- A public talent-profile document must contain only fields approved for public display. Keep phone numbers, email addresses, identity documents, home addresses, and other private details in a separate private document/collection.
- Add schema validation, ownership checks, allowed-field checks, size limits, and role-specific write rules before enabling user writes.
- Add explicit tests for updates and deletes, not just creates, before introducing write permissions.
- Do not use real personal data in emulator fixtures.

## Release gate

Do not replace the production deny-all rules until the emulator tests pass, the public/private document schema is agreed, trusted admin claims are provisioned securely, and a separate review confirms that the website's actual Firestore queries match these rules.
