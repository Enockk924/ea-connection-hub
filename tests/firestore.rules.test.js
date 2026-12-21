import { afterAll, beforeAll, beforeEach, describe, it } from "vitest";
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds
} from "@firebase/rules-unit-testing";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  serverTimestamp,
  Timestamp,
  writeBatch
} from "firebase/firestore";
import { readFile } from "node:fs/promises";

const projectId = "ea-connection-hub-rules-test";
let testEnv;

beforeAll(async () => {
  const rules = await readFile("firestore.rules", "utf8");
  testEnv = await initializeTestEnvironment({
    projectId,
    firestore: { rules }
  });
});

afterAll(async () => {
  await testEnv?.cleanup();
});

beforeEach(async () => {
  await testEnv.clearFirestore();
  await testEnv.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "jobs/public-job"), {
      title: "Sample public job",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/apply-job"), {
      title: "Finance Officer",
      organisationId: "org-a",
      applicationUrl: "",
      applicationMode: "simple",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/professional-job"), {
      title: "Finance Officer",
      organisationId: "org-a",
      applicationUrl: "",
      applicationMode: "professional",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/legacy-apply-job"), {
      title: "Finance Officer",
      organisationId: "org-a",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/professional-job-incomplete"), {
      title: "Finance Officer",
      organisationId: "org-a",
      applicationUrl: "",
      applicationMode: "professional",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/draft-job"), {
      title: "Sample draft job",
      status: "draft",
      visibility: "public"
    });
    await setDoc(doc(db, "jobs/private-job"), {
      title: "Sample private job",
      status: "published",
      visibility: "private"
    });
    await setDoc(doc(db, "talentDirectory/public-profile"), {
      displayName: "Sample worker",
      status: "published",
      visibility: "public"
    });
    await setDoc(doc(db, "talentDirectory/private-profile"), {
      displayName: "Private sample",
      status: "published",
      visibility: "private"
    });
    await setDoc(doc(db, "users/user-a"), { displayName: "User A" });
    await setDoc(doc(db, "users/user-b"), { displayName: "User B" });
    await setDoc(doc(db, "organisations/org-a"), {
      ownerUid: "user-a", type: "employer", status: "approved",
      displayName: "Example Employer"
    });
    await setDoc(doc(db, "organisations/org-b"), {
      ownerUid: "user-b", type: "employer", status: "approved",
      displayName: "Other Employer"
    });
    await setDoc(doc(db, "applications/app-a"), {
      applicantUid: "user-a",
      jobId: "public-job"
    });
    await setDoc(doc(db, "rentalEnquiries/enquiry-a"), {
      requesterUid: "user-a",
      vehicleId: "sample-vehicle"
    });
    await setDoc(doc(db, "reports/report-a"), { reason: "sample" });
    await setDoc(doc(db, "unlistedCollection/item-a"), { value: "sample" });
  });
});

describe("Firestore security rules", () => {
  it("allows visitors to read only published public jobs", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, "jobs/public-job")));
    await assertFails(getDoc(doc(db, "jobs/draft-job")));
    await assertFails(getDoc(doc(db, "jobs/private-job")));
  });

  it("allows only approved organisation owners to create private job drafts", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a").firestore();
    const otherDb = testEnv.authenticatedContext("user-b").firestore();
    const unapprovedDb = testEnv.authenticatedContext("user-c").firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "organisations/org-pending"), {
        ownerUid: "user-c", type: "employer", status: "pending", displayName: "Pending Employer"
      });
    });
    const draft = {
      ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
      title: "Regional Operations Officer",
      description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
      country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
      category: "Operations", applicationDeadline: "2027-02-28",
      applicationUrl: "https://example.org/apply", applicationMode: "simple",
      status: "draft", visibility: "private",
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(doc(ownerDb, "jobs/owner-draft"), draft));
    await assertSucceeds(getDoc(doc(ownerDb, "jobs/owner-draft")));
    await assertFails(setDoc(doc(otherDb, "jobs/other-org-draft"), { ...draft, ownerUid: "user-b" }));
    await assertFails(setDoc(doc(unapprovedDb, "jobs/pending-org-draft"), {
      ...draft, ownerUid: "user-c", organisationId: "org-pending"
    }));
    await assertFails(setDoc(doc(ownerDb, "jobs/self-published"), {
      ...draft, status: "published", visibility: "public"
    }));
    await assertFails(setDoc(doc(ownerDb, "jobs/wrong-owner"), {
      ...draft, ownerUid: "user-b"
    }));
    await assertFails(setDoc(doc(ownerDb, "jobs/extra-field"), {
      ...draft, featured: true
    }));
  });

  it("allows verified employers to edit only their own private vacancy drafts", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const draft = {
      ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
      title: "Regional Operations Officer",
      description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
      country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
      category: "Operations", applicationDeadline: "2027-02-28",
      applicationUrl: "https://example.org/apply", applicationMode: "simple",
      status: "draft", visibility: "private",
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    const jobRef = doc(ownerDb, "jobs/editable-draft");
    await assertSucceeds(setDoc(jobRef, draft));
    await assertSucceeds(updateDoc(jobRef, {
      title: "Senior Regional Operations Officer",
      applicationMode: "professional",
      updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(otherDb, "jobs/editable-draft"), {
      title: "Take over this vacancy", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      organisationId: "org-b", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      applicationUrl: "javascript:alert(1)", updatedAt: serverTimestamp()
    }));
  });

  it("lets only the verified owner correct a rejected private vacancy and resubmit it for review", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "jobs/rejected-correction"), {
        ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
        title: "Regional Operations Officer",
        description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
        country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
        category: "Operations", applicationDeadline: "2027-02-28",
        applicationUrl: "https://example.org/apply", applicationMode: "simple",
        status: "rejected", visibility: "private",
        reviewNote: "Incomplete vacancy details: add a clear list of responsibilities.",
        reviewedBy: "trusted-admin", reviewedAt: new Date(),
        createdAt: new Date(), updatedAt: new Date()
      });
    });
    const jobRef = doc(ownerDb, "jobs/rejected-correction");
    await assertSucceeds(updateDoc(jobRef, {
      description: "Coordinate daily operations, support regional teams, maintain service standards and prepare weekly reports.",
      updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(otherDb, "jobs/rejected-correction"), {
      title: "Take over this vacancy", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      reviewNote: "Erase the review team's feedback", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(jobRef, {
      status: "pending_review", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
  });

  it("allows verified approved employers to submit drafts for review but never publish them", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const draft = {
      ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
      title: "Regional Operations Officer",
      description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
      country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
      category: "Operations", applicationDeadline: "2027-02-28",
      applicationUrl: "https://example.org/apply", applicationMode: "simple",
      status: "draft", visibility: "private",
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    const jobRef = doc(ownerDb, "jobs/submission-test");
    await assertSucceeds(setDoc(jobRef, draft));
    await assertSucceeds(updateDoc(jobRef, {
      status: "pending_review", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      title: "Changed after submission", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(otherDb, "jobs/submission-test"), {
      status: "pending_review", updatedAt: serverTimestamp()
    }));
  });

  it("allows employers to pause or close published vacancies and requires review to reopen", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const publicJob = {
      ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
      title: "Regional Operations Officer",
      description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
      country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
      category: "Operations", applicationDeadline: "2027-02-28",
      applicationUrl: "", applicationMode: "simple",
      status: "published", visibility: "public"
    };
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "jobs/lifecycle-published"), publicJob);
      await setDoc(doc(context.firestore(), "jobs/lifecycle-closed"), {
        ...publicJob, status: "closed", visibility: "private"
      });
    });
    const jobRef = doc(ownerDb, "jobs/lifecycle-published");
    await assertSucceeds(updateDoc(jobRef, {
      status: "paused", visibility: "private", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(jobRef, {
      status: "pending_review", visibility: "private", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(otherDb, "jobs/lifecycle-closed"), {
      status: "pending_review", visibility: "private", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(doc(ownerDb, "jobs/lifecycle-closed"), {
      status: "pending_review", visibility: "private", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(ownerDb, "jobs/lifecycle-closed"), {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
  });

  it("requires published vacancy content updates to become private pending administrator review", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "jobs/published-update-request"), {
        ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
        title: "Regional Operations Officer",
        description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
        country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
        category: "Operations", applicationDeadline: "2027-02-28",
        applicationUrl: "https://example.org/apply", applicationMode: "simple",
        status: "published", visibility: "public",
        createdAt: new Date(), updatedAt: new Date(),
        publishedAt: new Date(), reviewedAt: new Date(), reviewedBy: "trusted-admin"
      });
    });
    const jobRef = doc(ownerDb, "jobs/published-update-request");
    const requestedTransition = {
      status: "pending_review", visibility: "private", updatedAt: serverTimestamp()
    };
    await assertFails(updateDoc(doc(otherDb, "jobs/published-update-request"), {
      ...requestedTransition, title: "Unauthorised change to another employer vacancy"
    }));
    await assertFails(updateDoc(jobRef, {
      ...requestedTransition, organisationName: "Changed organisation identity"
    }));
    await assertFails(updateDoc(jobRef, {
      title: "Changed without requesting review", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(jobRef, {
      ...requestedTransition,
      title: "Senior Regional Operations Officer",
      description: "Coordinate regional operations, support teams, maintain service standards and prepare weekly performance reports."
    }));
    await assertSucceeds(getDoc(jobRef));
    await assertFails(getDoc(doc(visitorDb, "jobs/published-update-request")));
    await assertFails(updateDoc(jobRef, {
      status: "published", visibility: "public", updatedAt: serverTimestamp()
    }));
  });

  it("reserves vacancy publication and moderation decisions for trusted admins", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "jobs/pending-admin-review"), {
        ownerUid: "user-a", organisationId: "org-a", organisationName: "Example Employer",
        title: "Regional Operations Officer",
        description: "Coordinate daily operations, support regional teams and maintain clear service standards.",
        country: "KE", city: "Nairobi", employmentType: "full-time", workMode: "hybrid",
        category: "Operations", applicationDeadline: "2027-02-28",
        applicationUrl: "https://example.org/apply", applicationMode: "simple",
        status: "pending_review", visibility: "private"
      });
    });
    await assertSucceeds(updateDoc(doc(adminDb, "jobs/pending-admin-review"), {
      status: "published", visibility: "public", publishedAt: serverTimestamp(),
      reviewedAt: serverTimestamp(), reviewedBy: "admin-user"
    }));
  });

  it("requires public job queries to constrain both visibility fields", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    const publicJobs = query(
      collection(db, "jobs"),
      where("status", "==", "published"),
      where("visibility", "==", "public")
    );
    await assertSucceeds(getDocs(publicJobs));
    await assertFails(getDocs(collection(db, "jobs")));
  });

  it("allows visitors to read only explicitly public talent directory entries", async () => {
    const db = testEnv.unauthenticatedContext().firestore();
    await assertSucceeds(getDoc(doc(db, "talentDirectory/public-profile")));
    await assertFails(getDoc(doc(db, "talentDirectory/private-profile")));
    const publicProfiles = query(
      collection(db, "talentDirectory"),
      where("status", "==", "published"),
      where("visibility", "==", "public")
    );
    await assertSucceeds(getDocs(publicProfiles));
  });

  it("lets users read their own account record, not another user's", async () => {
    const db = testEnv.authenticatedContext("user-a").firestore();
    await assertSucceeds(getDoc(doc(db, "users/user-a")));
    await assertFails(getDoc(doc(db, "users/user-b")));
  });

  it("allows applicants to manage only their own private profile", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const profile = {
      displayName: "Applicant Example", phone: "+254700000000", country: "KE",
      town: "Nairobi", workTypes: "House helper, cleaner", experienceNote: "",
      createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(doc(ownerDb, "privateProfiles/user-a"), profile));
    await assertSucceeds(getDoc(doc(ownerDb, "privateProfiles/user-a")));
    await assertFails(getDoc(doc(otherDb, "privateProfiles/user-a")));
    await assertFails(setDoc(doc(otherDb, "privateProfiles/user-a"), profile));
    await assertFails(setDoc(doc(ownerDb, "privateProfiles/user-a"), { ...profile, publicProfile: true }));
    await assertFails(updateDoc(doc(ownerDb, "privateProfiles/user-a"), {
      preferredCountries: ["KE", "INVALID"], updatedAt: serverTimestamp()
    }));
  });

  it("limits application reads to the applicant", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a").firestore();
    const otherDb = testEnv.authenticatedContext("user-b").firestore();
    await assertSucceeds(getDoc(doc(ownerDb, "applications/app-a")));
    await assertFails(getDoc(doc(otherDb, "applications/app-a")));
    const ownerQuery = query(
      collection(ownerDb, "applications"),
      where("applicantUid", "==", "user-a")
    );
    await assertSucceeds(getDocs(ownerQuery));
  });

  it("allows verified applicants to submit one application to an open internal job", async () => {
    const applicantDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: true
    }).firestore();
    const application = {
      jobId: "apply-job",
      jobTitle: "Finance Officer",
      applicantUid: "user-b",
      applicantName: "Applicant Example",
      applicantEmail: "applicant@example.com",
      applicantPhone: "+254700000000",
      applicantCountry: "KE",
      applicantCity: "Nairobi",
      workCategory: "House helper",
      experienceNote: "",
      employerOrgId: "org-a",
      applicationMode: "simple",
      coverLetter: "",
      status: "submitted",
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    const applicationRef = doc(applicantDb, "applications/user-b_apply-job");
    await assertSucceeds(setDoc(applicationRef, application));
    await assertSucceeds(getDoc(applicationRef));
    await assertFails(setDoc(applicationRef, application));
    await assertFails(updateDoc(applicationRef, { status: "shortlisted", updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(applicationRef, {
      status: "withdrawn", withdrawnAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, { status: "submitted", updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(testEnv.authenticatedContext("user-c", { email_verified: true }).firestore(), "applications/user-b_apply-job"), {
      status: "withdrawn", withdrawnAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(testEnv.authenticatedContext("user-b", { email_verified: false }).firestore(), "applications/user-b_apply-job"), {
      status: "withdrawn", withdrawnAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      status: "withdrawn", applicantPhone: "+254711111111",
      withdrawnAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      status: "withdrawn", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(testEnv.authenticatedContext("user-a", { email_verified: true }).firestore(), "applications/user-b_apply-job"), {
      status: "reviewing", updatedAt: serverTimestamp()
    }));
  });

  it("lets only the approved hiring employer read and update its applications", async () => {
    const applicantDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: true
    }).firestore();
    const employerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const unverifiedEmployerDb = testEnv.authenticatedContext("user-a", { email_verified: false }).firestore();
    const unrelatedDb = testEnv.authenticatedContext("user-c", { email_verified: true }).firestore();
    await setDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      jobId: "apply-job", jobTitle: "Finance Officer", applicantUid: "user-b",
      applicantName: "Applicant Example", applicantEmail: "applicant@example.com",
      applicantPhone: "+254700000000", applicantCountry: "KE", applicantCity: "Nairobi",
      workCategory: "House helper", experienceNote: "",
      employerOrgId: "org-a", applicationMode: "simple",
      coverLetter: "", status: "submitted",
      submittedAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
    await assertSucceeds(getDoc(doc(employerDb, "applications/user-b_apply-job")));
    await assertFails(getDoc(doc(unrelatedDb, "applications/user-b_apply-job")));
    const employerQuery = query(
      collection(employerDb, "applications"),
      where("employerOrgId", "==", "org-a")
    );
    await assertSucceeds(getDocs(employerQuery));
    const applicationRef = doc(employerDb, "applications/user-b_apply-job");
    await assertSucceeds(updateDoc(applicationRef, {
      interviewDate: "2027-01-15", interviewTime: "09:30",
      interviewLocation: "EA Connection Hub office, Nairobi",
      interviewNotes: "Bring your identification document. Ask for the reception desk.",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      interviewResponse: "confirmed", interviewResponseNote: "", interviewRespondedAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      interviewResponse: "reschedule_requested", interviewResponseNote: "I cannot attend at that time. Please suggest another time.", interviewRespondedAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      interviewResponse: "reschedule_requested", interviewResponseNote: "No", interviewRespondedAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      interviewResponse: "confirmed", interviewResponseNote: "", interviewRespondedAt: serverTimestamp(), updatedAt: serverTimestamp(), status: "not_selected"
    }));
    await assertSucceeds(updateDoc(applicationRef, {
      interviewDate: "2027-01-18", interviewTime: "11:00", interviewLocation: "Nairobi", interviewNotes: "Updated time",
      interviewScheduledAt: serverTimestamp(), interviewResponse: null, interviewResponseNote: null, interviewRespondedAt: null, updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(unrelatedDb, "applications/user-b_apply-job"), {
      interviewDate: "2027-01-16", interviewTime: "10:00",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(unverifiedEmployerDb, "applications/user-b_apply-job"), {
      interviewDate: "2027-01-16", interviewTime: "10:00",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      interviewDate: "2027-01-16", interviewTime: "10:00",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "15/01/2027", interviewTime: "09:30",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "2027-01-15", interviewTime: "25:70",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "2027-01-15", interviewTime: "09:30",
      interviewLocation: "N", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "2027-01-15", interviewTime: "09:30",
      interviewLocation: "Nairobi", interviewNotes: "x".repeat(501),
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "2027-01-15", interviewTime: "09:30",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp(),
      status: "shortlisted"
    }));


    await assertSucceeds(updateDoc(applicationRef, {
      status: "shortlisted", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      status: "reviewing", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(applicationRef, {
      status: "interview", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      status: "shortlisted", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(applicationRef, {
      status: "not_selected", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      status: "interview", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(unverifiedEmployerDb, "applications/user-b_apply-job"), {
      status: "reviewing", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      status: "shortlisted", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(applicationRef, {
      employerMessage: "Please attend an interview. We will contact you with the venue.", employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(unrelatedDb, "applications/user-b_apply-job"), {
      employerMessage: "Unauthorised message.", employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(unverifiedEmployerDb, "applications/user-b_apply-job"), {
      employerMessage: "Unverified employer message.", employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      employerMessage: "Applicant cannot write an employer message.", employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      employerMessage: "x".repeat(501), employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(applicationRef, {
      employerMessage: "Unsafe extra field.", employerMessageAt: serverTimestamp(), updatedAt: serverTimestamp(), status: "submitted"
    }));
    await assertFails(updateDoc(applicationRef, {
      interviewDate: "2027-01-17", interviewTime: "11:00",
      interviewLocation: "Nairobi", interviewNotes: "",
      interviewScheduledAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
  });

  it("allows simple applications to legacy vacancies without application mode or application URL fields", async () => {
    const applicantDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: true
    }).firestore();
    const legacyApplication = {
      jobId: "legacy-apply-job",
      jobTitle: "Finance Officer",
      applicantUid: "user-b",
      applicantName: "Applicant Example",
      applicantEmail: "applicant@example.com",
      applicantPhone: "+254700000000",
      applicantCountry: "KE",
      applicantCity: "Nairobi",
      workCategory: "House helper",
      experienceNote: "",
      employerOrgId: "org-a",
      applicationMode: "simple",
      coverLetter: "",
      status: "submitted",
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(
      doc(applicantDb, "applications/user-b_legacy-apply-job"),
      legacyApplication
    ));
  });

  it("allows professional applications only when the vacancy requests them", async () => {
    const applicantDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: true
    }).firestore();
    const professional = {
      jobId: "professional-job", jobTitle: "Finance Officer", applicantUid: "user-b",
      applicantName: "Applicant Example", applicantEmail: "applicant@example.com",
      applicantPhone: "+254700000000", applicantCountry: "KE", applicantCity: "Nairobi",
      workCategory: "Finance", experienceNote: "",
      employerOrgId: "org-a", applicationMode: "professional",
      professionalSummary: "Experienced finance assistant with practical accounting experience.",
      skills: "bookkeeping, Excel, reconciliation", experienceYears: 3,
      education: "Diploma in accounting", coverLetter: "", status: "submitted",
      submittedAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(doc(applicantDb, "applications/user-b_professional-job"), professional));
    await assertFails(setDoc(doc(applicantDb, "applications/user-b_apply-job"), {
      ...professional, jobId: "apply-job"
    }));
    const incomplete = { ...professional, jobId: "professional-job-incomplete", professionalSummary: "" };
    await assertFails(setDoc(doc(applicantDb, "applications/user-b_professional-job-incomplete"), incomplete));
  });

  it("rejects unverified applicants, private jobs, external application routes and forged fields", async () => {
    const unverifiedDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: false
    }).firestore();
    const verifiedDb = testEnv.authenticatedContext("user-b", {
      email: "applicant@example.com", email_verified: true
    }).firestore();
    const base = {
      jobId: "apply-job", jobTitle: "Finance Officer", applicantUid: "user-b",
      applicantName: "Applicant Example", applicantEmail: "applicant@example.com",
      employerOrgId: "org-a", applicationMode: "simple",
      coverLetter: "", status: "submitted",
      submittedAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    await assertFails(setDoc(doc(unverifiedDb, "applications/user-b_apply-job"), base));
    await assertFails(setDoc(doc(verifiedDb, "applications/wrong-id"), base));
    await assertFails(setDoc(doc(verifiedDb, "applications/forged"), { ...base, admin: true }));
    await testEnv.withSecurityRulesDisabled(async context => {
      await updateDoc(doc(context.firestore(), "jobs/apply-job"), { applicationUrl: "https://example.org/apply" });
    });
    await assertFails(setDoc(doc(verifiedDb, "applications/user-b_apply-job"), base));
  });

  it("limits rental enquiry reads to the requester", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a").firestore();
    const otherDb = testEnv.authenticatedContext("user-b").firestore();
    await assertSucceeds(getDoc(doc(ownerDb, "rentalEnquiries/enquiry-a")));
    await assertFails(getDoc(doc(otherDb, "rentalEnquiries/enquiry-a")));
    const ownerQuery = query(
      collection(ownerDb, "rentalEnquiries"),
      where("requesterUid", "==", "user-a")
    );
    await assertSucceeds(getDocs(ownerQuery));
  });

  it("denies ordinary user writes to protected records", async () => {
    const db = testEnv.authenticatedContext("user-a").firestore();
    await assertFails(setDoc(doc(db, "jobs/new-job"), {
      status: "published",
      visibility: "public"
    }));
    await assertFails(setDoc(doc(db, "applications/new-app"), {
      applicantUid: "user-a"
    }));
    await assertFails(setDoc(doc(db, "users/user-a"), {
      displayName: "Changed by client"
    }));
  });

  it("allows a user to submit only their own valid pending role request", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a").firestore();
    const otherDb = testEnv.authenticatedContext("user-b").firestore();
    await assertSucceeds(setDoc(doc(ownerDb, "roleRequests/user-a"), {
      uid: "user-a",
      requestedRole: "employer",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
    await assertSucceeds(getDoc(doc(ownerDb, "roleRequests/user-a")));
    await assertFails(getDoc(doc(otherDb, "roleRequests/user-a")));
    await assertFails(setDoc(doc(ownerDb, "roleRequests/user-b"), {
      uid: "user-b",
      requestedRole: "employer",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
  });

  it("rejects privileged, malformed, or altered role requests", async () => {
    const db = testEnv.authenticatedContext("user-a").firestore();
    await assertFails(setDoc(doc(db, "roleRequests/admin-request"), {
      uid: "user-a",
      requestedRole: "admin",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(db, "roleRequests/bad-country"), {
      uid: "user-a",
      requestedRole: "jobSeeker",
      country: "XX",
      status: "pending",
      createdAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(db, "roleRequests/extra-field"), {
      uid: "user-a",
      requestedRole: "jobSeeker",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp(),
      approved: true
    }));
    await assertFails(setDoc(doc(db, "roleRequests/wrong-status"), {
      uid: "user-a",
      requestedRole: "jobSeeker",
      country: "KE",
      status: "approved",
      createdAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(db, "roleRequests/no-timestamp"), {
      uid: "user-a",
      requestedRole: "jobSeeker",
      country: "KE",
      status: "pending"
    }));
    await assertFails(setDoc(doc(db, "roleRequests/no-owner"), {
      requestedRole: "jobSeeker",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
    await assertSucceeds(setDoc(doc(db, "roleRequests/user-a"), {
      uid: "user-a",
      requestedRole: "jobSeeker",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(db, "roleRequests/user-a"), {
      uid: "user-a",
      requestedRole: "employer",
      country: "KE",
      status: "pending",
      createdAt: serverTimestamp()
    }));
  });

  it("denies report and unlisted collection access to ordinary users and visitors", async () => {
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    const userDb = testEnv.authenticatedContext("user-a").firestore();
    await assertFails(getDoc(doc(visitorDb, "reports/report-a")));
    await assertFails(getDoc(doc(userDb, "reports/report-a")));
    await assertFails(getDoc(doc(visitorDb, "unlistedCollection/item-a")));
    await assertFails(setDoc(doc(userDb, "unlistedCollection/new-item"), {
      value: "blocked"
    }));
  });



  it("lets an approved organisation owner read only their own organisation record", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a").firestore();
    const otherDb = testEnv.authenticatedContext("user-b").firestore();
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    await assertSucceeds(getDoc(doc(ownerDb, "organisations/org-a")));
    await assertFails(getDoc(doc(ownerDb, "organisations/org-b")));
    await assertSucceeds(getDoc(doc(adminDb, "organisations/org-a")));
    await assertFails(getDocs(collection(ownerDb, "organisations")));
  });

  it("allows only trusted admins to provision approved organisation records", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    const ordinaryDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    await assertFails(setDoc(doc(ordinaryDb, "organisations/forged-org"), {
      ownerUid: "user-a", type: "employer", status: "approved"
    }));
    await assertSucceeds(setDoc(doc(adminDb, "organisations/approved-org-123"), {
      ownerUid: "user-a", type: "employer", legalName: "Example Limited",
      displayName: "Example", country: "KE", city: "Nairobi",
      status: "approved", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertSucceeds(setDoc(doc(adminDb, "users/user-a"), {
      approvedRoles: ["employer"], organisationIds: ["approved-org-123"]
    }));
  });

  it("requires an organisation reference when an admin approves an organisation request", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "organisationRequests/user-a"), {
        uid: "user-a", organisationType: "employer", legalName: "Example Limited",
        displayName: "Example", country: "KE", city: "Nairobi", websiteUrl: "",
        contactEmail: "hello@example.com", description: "A genuine organisation applying to join the regional hub.",
        status: "pending", createdAt: new Date()
      });
    });
    await assertFails(updateDoc(doc(adminDb, "organisationRequests/user-a"), {
      status: "approved", reviewNote: "Verified.", reviewedBy: "admin-user",
      reviewedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(doc(adminDb, "organisationRequests/user-a"), {
      status: "approved", organisationId: "approved-org-123",
      reviewNote: "Verified.", reviewedBy: "admin-user", reviewedAt: serverTimestamp()
    }));
  });

  it("allows verified users to submit and read only their own organisation request", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true }).firestore();
    const request = {
      uid: "user-a", organisationType: "employer", legalName: "Example Limited",
      displayName: "Example", country: "KE", city: "Nairobi", websiteUrl: "https://example.com",
      contactEmail: "hello@example.com", description: "A real organisation applying to join the regional hub.",
      status: "pending", createdAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(doc(ownerDb, "organisationRequests/user-a"), request));
    await assertSucceeds(getDoc(doc(ownerDb, "organisationRequests/user-a")));
    await assertFails(getDoc(doc(otherDb, "organisationRequests/user-a")));
    await assertFails(setDoc(doc(ownerDb, "organisationRequests/user-b"), { ...request, uid: "user-b" }));
    await assertFails(setDoc(doc(ownerDb, "organisationRequests/user-a"), request));
  });

  it("rejects unverified, unsafe, malformed or self-approved organisation requests", async () => {
    const unverifiedDb = testEnv.authenticatedContext("user-a", { email_verified: false }).firestore();
    const verifiedDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    const base = {
      uid: "user-a", organisationType: "employer", legalName: "Example Limited",
      displayName: "Example", country: "KE", city: "Nairobi", websiteUrl: "",
      contactEmail: "hello@example.com", description: "A real organisation applying to join the regional hub.",
      status: "pending", createdAt: serverTimestamp()
    };
    await assertFails(setDoc(doc(unverifiedDb, "organisationRequests/user-a"), base));
    await assertFails(setDoc(doc(verifiedDb, "organisationRequests/user-a"), { ...base, status: "approved" }));
    await assertFails(setDoc(doc(verifiedDb, "organisationRequests/user-a"), { ...base, organisationType: "admin" }));
    await assertFails(setDoc(doc(verifiedDb, "organisationRequests/user-a"), { ...base, country: "XX" }));
    await assertFails(setDoc(doc(verifiedDb, "organisationRequests/user-a"), { ...base, websiteUrl: "javascript:alert(1)" }));
    await assertFails(setDoc(doc(verifiedDb, "organisationRequests/user-a"), { ...base, admin: true }));
  });


  it("allows verified users to submit private opportunity review requests only", async () => {
    const ownerDb = testEnv.authenticatedContext("user-a", { email_verified: true, email: "contact@example.org" }).firestore();
    const otherDb = testEnv.authenticatedContext("user-b", { email_verified: true, email: "other@example.org" }).firestore();
    const submission = {
      submitterUid: "user-a", organisationName: "Example Organisation", contactName: "A. Contact",
      contactEmail: "contact@example.org", country: "KE", category: "jobs",
      title: "Regional Operations Officer", summary: "A genuine vacancy with clear duties and application information.",
      sourceUrl: "https://example.org/vacancy", applicationUrl: "https://example.org/apply",
      deadlineDate: "2027-01-15", eligibility: "Applicants should meet the published requirements.",
      originalNoticeConfirmed: true, status: "pending", createdAt: serverTimestamp()
    };
    await assertSucceeds(setDoc(doc(ownerDb, "opportunitySubmissions/submission-a"), submission));
    await assertSucceeds(getDoc(doc(ownerDb, "opportunitySubmissions/submission-a")));
    await assertFails(getDoc(doc(otherDb, "opportunitySubmissions/submission-a")));
    await assertFails(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "opportunitySubmissions/submission-a")));
  });

  it("rejects unverified, malformed, self-approved and publicly writable submissions", async () => {
    const verifiedDb = testEnv.authenticatedContext("user-a", { email_verified: true, email: "contact@example.org" }).firestore();
    const unverifiedDb = testEnv.authenticatedContext("user-a", { email_verified: false, email: "contact@example.org" }).firestore();
    const base = {
      submitterUid: "user-a", organisationName: "Example Organisation", contactName: "A. Contact",
      contactEmail: "contact@example.org", country: "KE", category: "jobs",
      title: "Regional Operations Officer", summary: "A genuine vacancy with clear duties and application information.",
      sourceUrl: "https://example.org/vacancy", applicationUrl: "https://example.org/apply",
      deadlineDate: "", eligibility: "", originalNoticeConfirmed: true,
      status: "pending", createdAt: serverTimestamp()
    };
    await assertFails(setDoc(doc(unverifiedDb, "opportunitySubmissions/unverified"), base));
    await assertFails(setDoc(doc(verifiedDb, "opportunitySubmissions/unsafe-url"), { ...base, sourceUrl: "javascript:alert(1)" }));
    await assertFails(setDoc(doc(verifiedDb, "opportunitySubmissions/spoofed-email"), { ...base, contactEmail: "someone-else@example.org" }));
    await assertFails(setDoc(doc(verifiedDb, "opportunitySubmissions/self-approved"), { ...base, status: "approved-for-publication-review" }));
    await assertFails(setDoc(doc(verifiedDb, "opportunitySubmissions/extra-field"), { ...base, isAdmin: true }));
    await assertFails(setDoc(doc(verifiedDb, "opportunities/public-opportunity"), { status: "published", visibility: "public" }));
  });

  it("reserves opportunity submission review decisions for trusted admins", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    const userDb = testEnv.authenticatedContext("user-a", { email_verified: true }).firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "opportunitySubmissions/pending"), {
        submitterUid: "user-a", organisationName: "Example Organisation",
        contactName: "A. Contact", contactEmail: "contact@example.org",
        country: "KE", category: "jobs", title: "Regional Operations Officer",
        summary: "A genuine vacancy with clear duties and application information.",
        sourceUrl: "https://example.org/vacancy", applicationUrl: "https://example.org/apply",
        deadlineDate: "2027-01-15", eligibility: "Published requirements apply.",
        originalNoticeConfirmed: true, status: "pending", createdAt: new Date()
      });
    });
    await assertFails(updateDoc(doc(userDb, "opportunitySubmissions/pending"), {
      status: "approved-for-publication-review",
      reviewedAt: serverTimestamp(), reviewNote: "Unauthorised decision."
    }));
    await assertSucceeds(updateDoc(doc(adminDb, "opportunitySubmissions/pending"), {
      status: "approved-for-publication-review",
      reviewedAt: serverTimestamp(), reviewNote: "Original notice checked; proceed to editorial review."
    }));
  });

  it("keeps opportunity submissions private until an admin publishes a public listing", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", { admin: true }).firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    const ordinaryDb = testEnv.authenticatedContext("user-b").firestore();
    await testEnv.withSecurityRulesDisabled(async context => {
      await setDoc(doc(context.firestore(), "opportunitySubmissions/private-pending"), {
        submitterUid: "user-a", status: "pending"
      });
    });
    await assertFails(getDoc(doc(visitorDb, "opportunitySubmissions/private-pending")));
    await assertFails(getDoc(doc(visitorDb, "opportunities/private-pending")));
    await assertFails(setDoc(doc(ordinaryDb, "opportunities/unauthorised"), {
      title: "Unauthorised listing", status: "published", visibility: "public"
    }));
    await assertSucceeds(setDoc(doc(adminDb, "opportunities/public-approved"), {
      title: "Regional Operations Officer",
      description: "A genuine vacancy with clear duties and application information.",
      eligibilitySummary: "Published requirements apply.",
      type: "jobs", providerName: "Example Organisation",
      countryScope: "KE", country: "KE", deadline: "2027-01-15",
      sourceUrl: "https://example.org/vacancy",
      applicationUrl: "https://example.org/apply",
      status: "published", visibility: "public",
      sourceCheckedByAdmin: true, publishedAt: serverTimestamp(),
      lastCheckedAt: serverTimestamp(), submissionId: "private-pending"
    }));
    await assertSucceeds(getDoc(doc(visitorDb, "opportunities/public-approved")));
    await assertFails(getDoc(doc(visitorDb, "opportunities/unpublished")));
  });

  it("allows a trusted admin claim to manage protected records", async () => {
    const adminDb = testEnv.authenticatedContext("admin-user", {
      admin: true
    }).firestore();
    await assertSucceeds(getDoc(doc(adminDb, "reports/report-a")));
    await assertSucceeds(setDoc(doc(adminDb, "jobs/admin-job"), {
      status: "published",
      visibility: "public"
    }));
  });

  it("reserves organisation review decisions for trusted admins and protects application details", async () => {
    const ownerDb = testEnv.authenticatedContext("org-owner", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("other-user", { email_verified: true }).firestore();
    const adminDb = testEnv.authenticatedContext("trusted-admin", { admin: true }).firestore();
    const request = {
      uid: "org-owner", organisationType: "employer", legalName: "Example Limited",
      displayName: "Example", country: "KE", city: "Nairobi", websiteUrl: "https://example.com",
      contactEmail: "hello@example.com", description: "A real organisation applying to join the regional hub.",
      status: "pending", createdAt: serverTimestamp()
    };
    const ownerRef = doc(ownerDb, "organisationRequests/org-owner");
    await assertSucceeds(setDoc(ownerRef, request));
    const ownerDecision = {
      status: "approved", reviewNote: "Checks completed.",
      reviewedAt: serverTimestamp(), reviewedBy: "org-owner"
    };
    await assertFails(updateDoc(ownerRef, ownerDecision));
    await assertFails(updateDoc(doc(otherDb, "organisationRequests/org-owner"), {
      ...ownerDecision, reviewedBy: "other-user"
    }));
    const adminRef = doc(adminDb, "organisationRequests/org-owner");
    await assertSucceeds(updateDoc(adminRef, {
      status: "approved", organisationId: "verified-org-record-123",
      reviewNote: "Legal identity and contact checked.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin"
    }));
    await assertFails(updateDoc(adminRef, {
      status: "rejected", reviewNote: "Changed legal name.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin",
      legalName: "Different Company Limited"
    }));
  });

  it("keeps talent owner records private and requires consent before public listing", async () => {
    const ownerDb = testEnv.authenticatedContext("talent-owner", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("talent-other", { email_verified: true }).firestore();
    const adminDb = testEnv.authenticatedContext("trusted-admin", { admin: true }).firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    const profile = {
      ownerUid: "talent-owner", publicProfileId: "random-public-profile-identifier",
      displayName: "Sam", headline: "House helper and cleaner", summary: "Reliable household support and cleaning experience.",
      skills: ["Cleaning", "Cooking"], experienceYears: 2, sectors: ["Household work"],
      preferredCountries: ["KE"], availability: "immediately", consentToPublic: false,
      status: "draft", visibility: "private", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    const ref = doc(ownerDb, "talentProfiles/talent-owner");
    await assertSucceeds(setDoc(ref, profile));
    await assertSucceeds(getDoc(ref));
    await assertFails(getDoc(doc(otherDb, "talentProfiles/talent-owner")));
    await assertFails(getDoc(doc(visitorDb, "talentProfiles/talent-owner")));
    await assertFails(setDoc(doc(ownerDb, "talentDirectory/random-public-profile-identifier"), {
      displayName: "Sam", status: "published", visibility: "public"
    }));
    await assertFails(updateDoc(ref, {
      status: "published", visibility: "public", consentToPublic: true, updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(ref, {
      status: "pending_review", visibility: "private", consentToPublic: true,
      consentAt: serverTimestamp(), updatedAt: serverTimestamp()
    }));
    await assertFails(getDoc(doc(visitorDb, "talentProfiles/talent-owner")));
    const adminRef = doc(adminDb, "talentProfiles/talent-owner");
    await assertSucceeds(updateDoc(adminRef, {
      status: "published", visibility: "public", reviewNote: "Public consent and profile content reviewed.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(setDoc(doc(adminDb, "talentDirectory/random-public-profile-identifier"), {
      displayName: "Sam", headline: "House helper and cleaner",
      summary: "Reliable household support and cleaning experience.",
      skills: ["Cleaning", "Cooking"], experienceYears: 2, sectors: ["Household work"],
      preferredCountries: ["KE"], availability: "immediately", status: "published", visibility: "public"
    }));
    await assertSucceeds(getDoc(doc(visitorDb, "talentDirectory/random-public-profile-identifier")));
    await assertSucceeds(updateDoc(ref, {
      summary: "Updated profile awaiting a second moderation review.",
      status: "pending_review", visibility: "private", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(getDoc(doc(visitorDb, "talentDirectory/random-public-profile-identifier")));
    const batch = writeBatch(ownerDb);
    batch.delete(doc(ownerDb, "talentDirectory/random-public-profile-identifier"));
    batch.update(ref, {
      status: "withdrawn", visibility: "private", consentToPublic: false,
      consentWithdrawnAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
    await assertSucceeds(batch.commit());
    await assertFails(getDoc(doc(visitorDb, "talentDirectory/random-public-profile-identifier")));
    await assertSucceeds(getDoc(ref));
  });

  it("keeps agency profiles private until trusted review and restricts owner access", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      await setDoc(doc(context.firestore(), "organisations/agency-org"), {
        ownerUid: "agency-owner", type: "recruitmentAgency", status: "approved"
      });
    });
    const ownerDb = testEnv.authenticatedContext("agency-owner", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("other-user", { email_verified: true }).firestore();
    const adminDb = testEnv.authenticatedContext("trusted-admin", { admin: true }).firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    const profile = {
      orgId: "agency-org", ownerUid: "agency-owner", displayName: "Regional Talent Partners",
      description: "A recruitment agency supporting employers and candidates across selected East African markets.",
      countriesServed: ["KE", "UG"], sectors: ["Hospitality", "Operations"],
      specialisations: ["Permanent recruitment"], languages: ["English", "Swahili"],
      websiteUrl: "https://example.org", contactUrl: "https://example.org/contact",
      status: "draft", visibility: "private", createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    };
    const ref = doc(ownerDb, "agencyProfiles/agency-org");
    await assertSucceeds(setDoc(ref, profile));
    await assertSucceeds(getDoc(ref));
    await assertFails(getDoc(doc(otherDb, "agencyProfiles/agency-org")));
    await assertFails(getDoc(doc(visitorDb, "agencyProfiles/agency-org")));
    await assertFails(setDoc(doc(ownerDb, "agencyDirectory/agency-org"), {
      orgId: "agency-org", displayName: "Unreviewed Agency", status: "published", visibility: "public"
    }));
    await assertFails(updateDoc(ref, { status: "published", visibility: "public", updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, { description: "A trusted recruitment agency serving employers and candidates across East African markets.", updatedAt: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref, { status: "pending_review", updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(otherDb, "agencyProfiles/agency-org"), { status: "published", visibility: "public", updatedAt: serverTimestamp() }));
    const adminRef = doc(adminDb, "agencyProfiles/agency-org");
    await assertSucceeds(updateDoc(adminRef, {
      status: "published", visibility: "public", reviewNote: "Agency identity and public profile checked.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin", updatedAt: serverTimestamp()
    }));
    await assertFails(getDoc(doc(visitorDb, "agencyProfiles/agency-org")));
    await assertSucceeds(setDoc(doc(adminDb, "agencyDirectory/agency-org"), {
      orgId: "agency-org", displayName: "Regional Talent Partners",
      description: "A recruitment agency supporting employers and candidates across selected East African markets.",
      countriesServed: ["KE", "UG"], sectors: ["Hospitality"], specialisations: ["Permanent recruitment"],
      languages: ["English"], websiteUrl: "https://example.org", contactUrl: "https://example.org/contact",
      status: "published", visibility: "public"
    }));
    await assertSucceeds(getDoc(doc(visitorDb, "agencyDirectory/agency-org")));
    await assertFails(updateDoc(ref, { reviewNote: "Fake review", updatedAt: serverTimestamp() }));
  });

  it("limits employer agency mandates to one published vacancy and no candidate data", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "organisations/employer-org"), {
        ownerUid: "employer-owner", type: "employer", status: "approved", displayName: "Example Employer"
      });
      await setDoc(doc(db, "organisations/agency-org"), {
        ownerUid: "agency-owner", type: "recruitmentAgency", status: "approved", displayName: "Example Agency"
      });
      await setDoc(doc(db, "agencyProfiles/agency-org"), {
        orgId: "agency-org", ownerUid: "agency-owner", displayName: "Example Agency",
        status: "published", visibility: "public"
      });
      await setDoc(doc(db, "agencyDirectory/agency-org"), {
        orgId: "agency-org", displayName: "Example Agency", status: "published", visibility: "public"
      });
      await setDoc(doc(db, "jobs/mandated-job"), {
        ownerUid: "employer-owner", organisationId: "employer-org",
        title: "Office Administrator", country: "KE", status: "published", visibility: "public"
      });
      await setDoc(doc(db, "jobs/private-job-for-mandate"), {
        ownerUid: "employer-owner", organisationId: "employer-org",
        title: "Private draft", country: "KE", status: "draft", visibility: "private"
      });
    });
    const employerDb = testEnv.authenticatedContext("employer-owner", { email_verified: true }).firestore();
    const agencyDb = testEnv.authenticatedContext("agency-owner", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("other-owner", { email_verified: true }).firestore();
    const mandate = {
      employerOrgId: "employer-org", employerOwnerUid: "employer-owner", employerName: "Example Employer",
      agencyOrgId: "agency-org", agencyName: "Example Agency",
      jobId: "mandated-job", jobTitle: "Office Administrator", country: "KE",
      scope: "vacancy_promotion_only", candidateDataAccess: "none",
      status: "invited", message: "Promote this published vacancy only.",
      createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      expiresAt: Timestamp.fromMillis(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };
    const ref = doc(employerDb, "agencyMandates/mandate-one");
    await assertSucceeds(setDoc(ref, mandate));
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(getDoc(doc(agencyDb, "agencyMandates/mandate-one")));
    await assertFails(getDoc(doc(otherDb, "agencyMandates/mandate-one")));
    await assertFails(setDoc(doc(employerDb, "agencyMandates/private-job-invite"), {
      ...mandate, jobId: "private-job-for-mandate", jobTitle: "Private draft"
    }));
    await assertFails(setDoc(doc(employerDb, "agencyMandates/candidate-access"), {
      ...mandate, candidateDataAccess: "all"
    }));
    await assertFails(updateDoc(ref, {
      status: "accepted", acceptedAt: serverTimestamp(),
      acceptedByUid: "employer-owner", updatedAt: serverTimestamp()
    }));
    const agencyRef = doc(agencyDb, "agencyMandates/mandate-one");
    await assertSucceeds(updateDoc(agencyRef, {
      status: "accepted", acceptedAt: serverTimestamp(),
      acceptedByUid: "agency-owner", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(agencyRef, {
      status: "revoked", revokedAt: serverTimestamp(),
      revokedByUid: "agency-owner", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(ref, {
      status: "revoked", revokedAt: serverTimestamp(),
      revokedByUid: "employer-owner", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(getDoc(agencyRef));
  });

  it("lets an approved employer query only its sent talent-interest requests", async () => {
    await testEnv.withSecurityRulesDisabled(async (context) => {
      const db = context.firestore();
      await setDoc(doc(db, "organisations/employer-interest-org"), {
        ownerUid: "interest-employer", type: "employer", status: "approved"
      });
      await setDoc(doc(db, "organisations/other-interest-org"), {
        ownerUid: "other-employer", type: "employer", status: "approved"
      });
      await setDoc(doc(db, "talentProfiles/interest-worker"), {
        ownerUid: "interest-worker", publicProfileId: "public-interest-profile"
      });
      await setDoc(doc(db, "talentInterests/public-interest-profile__employer-interest-org"), {
        profileId: "public-interest-profile", talentDisplayName: "Sample Worker",
        employerOrgId: "employer-interest-org", employerOwnerUid: "interest-employer",
        employerName: "Example Employer", message: "We would like to discuss a role.",
        status: "accepted", contactShared: true, contactPhone: "+254700000000",
        createdAt: Timestamp.fromMillis(1000), updatedAt: Timestamp.fromMillis(1000)
      });
      await setDoc(doc(db, "talentInterests/public-interest-profile__other-interest-org"), {
        profileId: "public-interest-profile", talentDisplayName: "Sample Worker",
        employerOrgId: "other-interest-org", employerOwnerUid: "other-employer",
        employerName: "Other Employer", message: "",
        status: "pending", contactShared: false,
        createdAt: Timestamp.fromMillis(2000), updatedAt: Timestamp.fromMillis(2000)
      });
    });

    const employerDb = testEnv.authenticatedContext("interest-employer", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("other-employer", { email_verified: true }).firestore();
    const workerDb = testEnv.authenticatedContext("interest-worker", { email_verified: true }).firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();

    const ownRequests = query(
      collection(employerDb, "talentInterests"),
      where("employerOwnerUid", "==", "interest-employer"),
      where("employerOrgId", "==", "employer-interest-org")
    );
    const ownSnapshot = await assertSucceeds(getDocs(ownRequests));
    if (ownSnapshot.size !== 1) throw new Error("Employer should see only its own organisation's request.");
    if (ownSnapshot.docs[0].data().contactPhone !== "+254700000000") {
      throw new Error("The accepted request should contain the worker-approved shared phone.");
    }

    const otherRequests = query(
      collection(otherDb, "talentInterests"),
      where("employerOwnerUid", "==", "interest-employer"),
      where("employerOrgId", "==", "employer-interest-org")
    );
    await assertFails(getDocs(otherRequests));
    await assertSucceeds(getDoc(doc(workerDb, "talentInterests/public-interest-profile__employer-interest-org")));
    await assertFails(getDoc(doc(visitorDb, "talentInterests/public-interest-profile__employer-interest-org")));
    await assertFails(updateDoc(doc(employerDb, "talentInterests/public-interest-profile__employer-interest-org"), {
      status: "declined", contactShared: false, updatedAt: serverTimestamp()
    }));
  });

  it("keeps saved tracker records private to each signed-in account", async () => {
    const ownerDb = testEnv.authenticatedContext("tracker-owner").firestore();
    const otherDb = testEnv.authenticatedContext("tracker-other").firestore();
    const visitorDb = testEnv.unauthenticatedContext().firestore();
    const saved = {
      category: "Jobs & Recruitment", title: "House Helper", provider: "Example Household",
      country: "KE", deadline: "", stage: "Saved", notes: "Call after reviewing duties.",
      detailUrl: "https://ea-connection-hub.web.app/details.html?type=jobs&id=job-a",
      applicationUrl: "https://example.org/apply", savedAt: "2026-12-17T10:00:00.000Z",
      updatedAt: serverTimestamp()
    };
    const ownerRef = doc(ownerDb, "users/tracker-owner/savedTracker/jobs:job-a");
    await assertSucceeds(setDoc(ownerRef, saved));
    await assertSucceeds(getDoc(ownerRef));
    await assertFails(getDoc(doc(otherDb, "users/tracker-owner/savedTracker/jobs:job-a")));
    await assertFails(getDoc(doc(visitorDb, "users/tracker-owner/savedTracker/jobs:job-a")));
    await assertSucceeds(updateDoc(ownerRef, { stage: "Preparing", updatedAt: serverTimestamp() }));
    await assertFails(updateDoc(doc(otherDb, "users/tracker-owner/savedTracker/jobs:job-a"), {
      stage: "Applied", updatedAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(ownerDb, "users/tracker-owner/savedTracker/unsafe"), { ...saved, stage: "Published" }));
    await assertFails(setDoc(doc(ownerDb, "users/tracker-owner/savedTracker/extra"), { ...saved, isAdmin: true }));
    await assertFails(setDoc(doc(ownerDb, "users/tracker-owner/savedTracker/bad-url"), { ...saved, detailUrl: "javascript:alert(1)" }));
    await assertFails(setDoc(doc(ownerDb, "users/tracker-owner/savedTracker/oversized-note"), { ...saved, notes: "x".repeat(2001) }));
    await assertSucceeds(setDoc(doc(otherDb, "users/tracker-other/savedTracker/own-item"), saved));
  });


  it("allows verified users to submit private safety reports and limits moderation to trusted admins", async () => {
    const reporterDb = testEnv.authenticatedContext("reporter-user", { email_verified: true }).firestore();
    const otherDb = testEnv.authenticatedContext("other-user", { email_verified: true }).firestore();
    const unverifiedDb = testEnv.authenticatedContext("unverified-user", { email_verified: false }).firestore();
    const adminDb = testEnv.authenticatedContext("trusted-admin", { admin: true }).firestore();
    const reportData = {
      reporterUid: "reporter-user",
      targetType: "listing",
      targetUrl: "https://ea-connection-hub.web.app/details.html?id=sample",
      category: "fraud",
      details: "The listing asks applicants to pay a placement fee before an interview.",
      status: "pending",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    const reportRef = doc(reporterDb, "reports/report-from-user-12345");
    await assertSucceeds(setDoc(reportRef, reportData));
    await assertSucceeds(getDoc(reportRef));
    await assertFails(getDoc(doc(otherDb, "reports/report-from-user-12345")));
    await assertFails(getDoc(doc(testEnv.unauthenticatedContext().firestore(), "reports/report-from-user-12345")));
    await assertFails(setDoc(doc(unverifiedDb, "reports/unverified-report-12345"), {
      ...reportData, reporterUid: "unverified-user"
    }));
    await assertFails(setDoc(doc(reporterDb, "reports/extra-field-report-12345"), {
      ...reportData, privateEmail: "someone@example.com"
    }));
    await assertFails(setDoc(doc(reporterDb, "reports/invalid-url-report-12345"), {
      ...reportData, targetUrl: "javascript:alert(1)"
    }));
    await assertFails(updateDoc(reportRef, {
      status: "resolved", moderationNote: "Resolved by reporter.",
      reviewedAt: serverTimestamp(), reviewedBy: "reporter-user", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(getDoc(doc(adminDb, "reports/report-from-user-12345")));
    await assertSucceeds(updateDoc(doc(adminDb, "reports/report-from-user-12345"), {
      status: "investigating",
      moderationNote: "Reviewing the reported listing and supporting details.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin", updatedAt: serverTimestamp()
    }));
    await assertSucceeds(updateDoc(doc(adminDb, "reports/report-from-user-12345"), {
      status: "resolved",
      moderationNote: "The listing was reviewed and the concern was addressed.",
      reviewedAt: serverTimestamp(), reviewedBy: "trusted-admin", updatedAt: serverTimestamp()
    }));
    await assertFails(updateDoc(doc(adminDb, "reports/report-from-user-12345"), {
      status: "pending", updatedAt: serverTimestamp()
    }));
    await assertFails(setDoc(doc(adminDb, "reports/admin-created-report-12345"), reportData));
    await assertFails(updateDoc(doc(adminDb, "reports/report-from-user-12345"), {
      reporterUid: "trusted-admin", updatedAt: serverTimestamp()
    }));
  });

});
