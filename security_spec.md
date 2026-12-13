# Security Specification & Payload-First TDD (`E=TC²`)

## 1. Data Invariants
1. **Master Gate & Ownership**: A `DispatchTicket` (`/users/{userId}/tickets/{ticketId}`) or `ChatMessage` (`/users/{userId}/chatMessages/{messageId}`) cannot be created unless the parent `/users/{userId}` document exists and `userId == request.auth.uid`.
2. **Verified Identity**: Every write operation requires `request.auth != null && request.auth.token.email_verified == true`.
3. **No Self-Assigned Privileges**: `UserProfile.role` must strictly equal `"client"`. Any attempt to create or update `role` to `"admin"` or inject an `isAdmin` field is denied.
4. **PII Isolation**: `/users/{userId}` and all subcollections contain PII (`email`, `phone`, `fullName`, private troubleshooting details) and are strictly readable only by `isOwner(userId)` (`request.auth.uid == userId`). Blanket `isSignedIn()` reads are prohibited.
5. **Temporal & Field Immutability**: `createdAt` must equal `request.time` on creation and never change on update. `updatedAt` must equal `request.time` on both create and update. `uid`, `userId`, `ticketCode`, and `division` are immutable after creation.
6. **Terminal State Locking**: Once a `DispatchTicket` reaches `status == "resolved"`, all subsequent updates are rejected.
7. **Strict Schema & Bounds (Anti-Shadow-Field & Anti-DoW)**: Every document write enforces `hasAll` and `hasOnly` key allowlists, regex-guarded IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars), and verbatim `minLength`/`maxLength` limits synced with `firebase-blueprint.json`.
8. **Secure List Queries**: `allow list` on subcollections evaluates `userId == request.auth.uid && resource.data.userId == request.auth.uid` without using `get()` or `exists()`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unverified Email Write**: Authenticated token with `email_verified: false` attempts to create `/users/u1/tickets/t1` -> **DENIED**.
2. **Cross-Tenant PII Read**: Authenticated user `u2` attempts `get` on `/users/u1` or `/users/u1/tickets/t1` -> **DENIED**.
3. **Identity Spoofing on Create**: User `u1` creates `/users/u1/tickets/t1` with `userId: "u2"` -> **DENIED**.
4. **Self-Assigned Admin Role**: User `u1` creates `/users/u1` with `role: "admin"` -> **DENIED**.
5. **Shadow / Ghost Field Injection**: User `u1` creates `/users/u1/tickets/t1` with extra field `isVerified: true` -> **DENIED**.
6. **Orphaned Subcollection Write**: User `u1` creates `/users/u1/tickets/t1` when parent `/users/u1` does not exist -> **DENIED**.
7. **ID Poisoning Attack**: User `u1` writes `/users/u1/tickets/bad$id/../../../` or a 200-char document ID -> **DENIED**.
8. **Resource Exhaustion / Value Poisoning**: User `u1` writes `projectDetails` with 2,500 chars (> 2,000 limit) or `text` with 10,000 chars (> 8,000 limit) -> **DENIED**.
9. **Client Timestamp Forgery**: User `u1` supplies a backdated client timestamp (`createdAt != request.time`) -> **DENIED**.
10. **Immutable Field Mutation**: User `u1` updates `/users/u1/tickets/t1` attempting to alter `ticketCode` or `division` -> **DENIED**.
11. **Terminal State Bypass**: User `u1` updates a ticket whose `existing().status == "resolved"` back to `"submitted"` or updates a cancelled/completed callback -> **DENIED**.
12. **Chat Message Tampering & Admin Status Spoofing**: User `u1` attempts to `update` an existing `/users/u1/chatMessages/m1` document, OR an attacker with `email: "john203995@gmail.com"` and `email_verified: false` (or any non-admin user) attempts to write `/deskStatus/secretary` -> **DENIED**.

## 3. Additional Collection Invariants (`DeskStatus` & `ScheduledCallback`)
- **`/deskStatus/{statusId}`**: Public `get` only (`allow list: if false;`), strictly zero PII (`mode`, optional `statusNote` <= 200 chars, `updatedAt == request.time`). Only bootstrapped verified admin (`request.auth.token.email == 'john203995@gmail.com' && request.auth.token.email_verified == true`) may create or update `/deskStatus/secretary`. Deletes are denied.
- **`/users/{userId}/callbacks/{callbackId}`**: Owner-private PII-isolated subcollection guarded by Master Gate `parentUserExists(userId)`, `isVerifiedOwner(userId)`, strict `callbackCode` pattern (`^ETC2-CBK-[0-9]{6}$`), `preferredDate` pattern (`^[0-9]{4}-[0-9]{2}-[0-9]{2}$`), immutable fields (`userId`, `callbackCode`, `division`, `createdAt`), and terminal state locking (`existing().status == 'scheduled'`).
