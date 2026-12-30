# PixelAI Arcade Security Specification

## 1. Data Invariants
1. **PII Isolation**: User email addresses reside exclusively in `/userPrivate/{userId}` and are readable only by `request.auth.uid == userId`. `/playerProfiles/{userId}` contains zero PII.
2. **Leaderboard Visibility Gate**: Listing `/playerProfiles` is enforced by `resource.data.visibility == 'arcade' || resource.data.userId == request.auth.uid`. Private players are never exposed to list queries.
3. **Owner-Only Progress**: `/userProgress/{userId}` can only be read, created, or updated by its owner (`request.auth.uid == userId`). Lists are disabled.
4. **Bounded Arrays**: `completedLessons`, `completedQuizzes`, and `unlockedBadges` are capped at 20 items max, with first-element string type checks when non-empty.
5. **Relational Integrity on Friend Links**: Creating a `/friendLinks/{linkId}` document requires the referenced `friendId` to exist in `/playerProfiles`, forbids self-friending (`friendId != request.auth.uid`), and enforces deterministic document ID `${ownerId}_${friendId}`.
6. **Immutable Fields & Server Timestamps**: `userId`, `ownerId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Identity Spoofing on Profile Create**: `{ userId: "victimUid", displayName: "Hacker", ... }` under attacker UID -> DENIED.
2. **Shadow Field Injection**: Valid `PlayerProfile` plus `isAdmin: true` -> DENIED by `hasOnly(...)`.
3. **Email Leak via Profile**: Reading `/userPrivate/otherUid` while signed in as `attackerUid` -> DENIED.
4. **Unverified Email Write**: Creating `/playerProfiles/uid` with `email_verified: false` -> DENIED.
5. **ID Poisoning**: Creating `/playerProfiles/<200-char-invalid-id!@#>` -> DENIED by `isValidId()`.
6. **XP Overflow**: Setting `xp: 99999999` on `/playerProfiles/uid` -> DENIED by range check `<= 100000`.
7. **Immutable Timestamp Tamper**: Updating `createdAt` on `/playerProfiles/uid` -> DENIED by `affectedKeys().hasOnly(...)` and `createdAt == existing().createdAt`.
8. **Fake Client Timestamp**: Setting `updatedAt: "2020-01-01T00:00:00Z"` -> DENIED by `updatedAt == request.time`.
9. **Array Bomb on Progress**: Sending `completedLessons` with 500 elements -> DENIED by `.size() <= 20`.
10. **Self-Friend Link**: Creating `/friendLinks/u1_u1` with `ownerId == friendId` -> DENIED.
11. **Orphan Friend Link**: Creating `/friendLinks/u1_nonexistent` where target profile does not exist -> DENIED by `exists(...)`.
12. **Blanket List of Private Docs**: Listing `/userPrivate` or `/userProgress` -> DENIED (`allow list: if false`).
