# MG TRAVELS Security Specification (Phase 0)

## 1. Data Invariants
1. Every document under `/users/{userId}` and its subcollections (`bookings`, `vehicles`, `drivers`, `transactions`, `settings`) MUST belong to `request.auth.uid == userId` (verified email) or an explicitly verified administrator.
2. `ownerId` MUST match `request.auth.uid` on creation and MUST remain immutable on update.
3. `createdAt` MUST equal `request.time` on creation and remain immutable on update; `updatedAt` MUST equal `request.time` on both create and update.
4. All document IDs (`userId`, `bookingId`, `vehicleId`, `driverId`, `transactionId`, `settingId`) MUST match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
5. Every string field MUST have an explicit `.size()` upper bound matching `firebase-blueprint.json` to prevent resource exhaustion / oversized payloads.
6. No unverified accounts (`email_verified != true`) or unauthenticated users may read or write any workspace document.
7. List queries MUST enforce `resource.data.ownerId == request.auth.uid` inside the rule itself rather than delegating filtering to the client.

## 2. The Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/write to `/users/{uid}/bookings/{id}`.
2. Unverified email account (`email_verified == false`) attempting to create a booking.
3. Identity spoofing: User A writing `/users/{userB}/bookings/{id}` or setting `ownerId: userB`.
4. Ghost field injection ("Shadow Update"): Adding `isAdmin: true` or `shadowField: "x"` to a booking payload.
5. Oversized ID poisoning: Document ID exceeding 128 chars or containing invalid symbols (`../admin`).
6. Oversized string DoS: `pickupAddress` with 5,000 characters (limit 240).
7. Type confusion: `bookingAmount: "5500"` (string instead of number) or negative amount `-100`.
8. Invalid enum value: `paymentStatus: "Free"` instead of `['Pending', 'Given']`.
9. Client timestamp tampering: `createdAt` or `updatedAt` set to a past date instead of `request.time`.
10. Immutable field mutation: Updating `ownerId` or `createdAt` on an existing booking.
11. Cross-user list scraping: User A running `list` on `/users/{userB}/bookings`.
12. Email spoofing on admin gate: Email matching admin string with `email_verified == false`.
