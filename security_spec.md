# Security Specification — ADHIKAAR SAATHI Firestore Rules

## 1. Data Invariants
1. A `/users/{userId}` document contains PII (`email`, `phoneNumber`, `displayName`) and personal eligibility fields; it may ONLY be read or written by the authenticated user whose `request.auth.uid == userId` AND whose identity is verified (`email_verified == true` for Google/Email, or `sign_in_provider == 'phone'` for verified Mobile OTP).
2. No user can list `/users` (prevents scraping citizen records).
3. A `/users/{userId}/savedSchemes/{schemeId}` document cannot exist without a verified parent `/users/{userId}` document belonging to `request.auth.uid`, and `schemeId` must match `data.schemeId`.
4. `ownerUid` and `createdAt` (or `savedAt`) are immutable after creation; `createdAt`/`updatedAt`/`savedAt` must equal `request.time`.
5. No unknown/shadow fields are permitted (`keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` + `isValid*()` on update), and `preferredLanguage` must be one of the 10 supported language codes (`en`, `hi`, `mr`, `bn`, `ta`, `te`, `gu`, `kn`, `pa`, `ml`).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read of `/users/user123`: DENIED
2. Authenticated non-owner read of `/users/otherUser`: DENIED
3. Unverified email account (`email_verified == false`, provider `password`) creating `/users/{uid}`: DENIED
4. Cross-owner write (`ownerUid: "someoneElse"`) under `/users/{uid}`: DENIED
5. List query on `/users` collection: DENIED
6. Ghost/shadow field (`isAdmin: true` or `role: "admin"`) on create `/users/{uid}`: DENIED
7. Client-forged `createdAt` timestamp not equal to `request.time`: DENIED
8. Oversized `displayName` (>100 chars) or `profileCourse` (>100 chars): DENIED
9. Malicious doc ID (`userId` >128 chars or containing invalid chars): DENIED
10. Update modifying immutable `ownerUid` or `createdAt`: DENIED
11. Update setting `updatedAt` != `request.time`: DENIED
12. Creating `/users/{uid}/savedSchemes/pm-kisan` without existing parent `/users/{uid}` or mismatched `schemeId`: DENIED
