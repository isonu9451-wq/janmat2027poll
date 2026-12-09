# Security Specification: UP 2027 – Public Choice

## 1. Data Invariants
1. **Unique Salted Vote Keys**: A document in `/votes/{voteHash}` is keyed by a 64-character lowercase hex SHA-256 salted hash (`^[a-f0-9]{64}$`). Duplicate creation is blocked via `!exists(...)`, and updates/deletes are strictly forbidden (`allow update, delete: if false`).
2. **No Raw Contact PII**: Neither `/votes` nor `/otpRequests` stores raw mobile numbers or email addresses. Listing (`allow list`) is strictly disabled on both collections to prevent enumeration.
3. **Strict Age & Candidate Bounds**: Every vote must specify an integer `age` in `[18, 99]`, a `candidateId` matching one of the 6 registered candidates, a non-empty `district` string (`<= 64` chars), and `createdAt == request.time`.
4. **District Math Consistency**: In `/districtStats/{districtSlug}`, `total` must always equal the exact sum of the 6 candidate counts in `counts`, and updates may only increment `total` by `+1` and mutate `counts`, `total`, and `updatedAt`.
5. **Candidate Count Integrity**: In `/candidates/{candidateId}`, updates may only increment `verifiedVotes` by `+1` and update `updatedAt`.
6. **Baseline Isolation**: `/baseline/{candidateId}` is immutable after creation (`allow update, delete: if false`) and never contributes to `districtStats`.

## 2. Adversarial Test Cases ("Dirty Dozen" Payloads)
1. **Shadow Field on Vote**: `POST /votes/{hash}` with extra `{ isAdmin: true }` -> Rejected by `keys().hasOnly(...)`.
2. **Underage Vote**: `POST /votes/{hash}` with `age: 17` -> Rejected by `data.age >= 18`.
3. **Overage / Non-Int Age**: `POST /votes/{hash}` with `age: "25"` or `age: 150` -> Rejected by `data.age is int && data.age <= 99`.
4. **Invalid Candidate ID**: `POST /votes/{hash}` with `candidateId: "unknown-person"` -> Rejected by allowlist check.
5. **Client-Spoofed Timestamp**: `POST /votes/{hash}` with `createdAt: "2020-01-01T00:00:00Z"` -> Rejected by `createdAt == request.time`.
6. **Vote Mutation / Tampering**: `UPDATE /votes/{hash}` changing `candidateId` -> Rejected by `allow update: if false`.
7. **Vote Enumeration**: `LIST /votes` -> Rejected by `allow list: if false`.
8. **OTP Enumeration**: `LIST /otpRequests` -> Rejected by `allow list: if false`.
9. **Malformed Document ID**: `POST /votes/../../etc/passwd` or oversized 2KB ID -> Rejected by `isValidHashId` / `isValidId`.
10. **District Total Mismatch**: `POST /districtStats/lucknow` where `total: 999` while `counts` sum to `10` -> Rejected by exact sum invariant.
11. **Candidate Mass Increment**: `UPDATE /candidates/akhilesh-yadav` setting `verifiedVotes: existing + 100` -> Rejected by `incoming().verifiedVotes == existing().verifiedVotes + 1`.
12. **Baseline Tampering**: `UPDATE /baseline/yogi-adityanath` -> Rejected by `allow update: if false`.
