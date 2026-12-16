# Security Specification & Red-Team Payloads — Oculare Painel Restrito

## 1. Data Invariants
1. Public visitors can ONLY `create` documents in `/consultationRequests/{requestId}`; they can NEVER `get`, `list`, `update`, or `delete` any document (PII protection for `name`, `phone`, `notes`).
2. Created `/consultationRequests/{requestId}` documents MUST start with `status == 'novo'`, `source == 'formulario_site'`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and MUST NOT contain `internalNote` or ghost keys.
3. Only verified Oculare admins (`email_verified == true` and either bootstrapped owner `christiankawan192@gmail.com` or registered in `/admins/{email}`) can `get`, `list`, `update`, or `delete` `/consultationRequests/{requestId}`.
4. Updates on `/consultationRequests/{requestId}` can only mutate `status`, `internalNote`, and `updatedAt`; `name`, `phone`, `interest`, `notes`, `source`, and `createdAt` are strictly immutable.
5. Only the bootstrapped owner (`christiankawan192@gmail.com` with `email_verified == true`) can `create` or `delete` entries in `/admins/{adminEmail}`, and cannot delete their own owner document.

## 2. Dirty Dozen Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Anonymous/non-admin `list` on `/consultationRequests` (PII scraping).
2. Anonymous/non-admin `get` on `/consultationRequests/{id}` (PII leak).
3. Signed-in random Google user with `email_verified: false` spoofing admin email.
4. Visitor `create` on `/consultationRequests/{id}` with ghost key `isAdmin: true` or `internalNote: "hacked"`.
5. Visitor `create` on `/consultationRequests/{id}` skipping initial state (`status: "concluido"`).
6. Visitor `create` on `/consultationRequests/{id}` with forged client `createdAt` != `request.time`.
7. Visitor `create` on `/consultationRequests/{id}` with 10KB junk `name` or `requestId` (Resource/DoW poisoning).
8. Visitor `create` on `/consultationRequests/{id}` with invalid `interest` value outside allowlist.
9. Non-admin `update` or `delete` on `/consultationRequests/{id}`.
10. Admin `update` on `/consultationRequests/{id}` attempting to alter immutable `phone` or `createdAt`.
11. Staff admin (non-owner) attempting `create` or `delete` in `/admins/{adminEmail}` (privilege escalation).
12. Read/write on any undeclared path (caught by default-deny `match /{document=**}`).
