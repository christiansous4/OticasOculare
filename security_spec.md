# Security Specification & Red-Team Payloads — Oculare Painel Restrito

## 1. Data Invariants
1. Public visitors can ONLY `create` documents in `/consultationRequests/{requestId}`; they can NEVER `get`, `list`, `update`, or `delete` any document (PII protection for `name`, `phone`, `notes`).
2. Created `/consultationRequests/{requestId}` documents MUST start with `status == 'novo'`, `source == 'formulario_site'`, server timestamps (`createdAt == request.time`, `updatedAt == request.time`), and MUST NOT contain `internalNote` or ghost keys.
3. Only verified Oculare admins (`email_verified == true` and either bootstrapped owner `christiankawan192@gmail.com` or registered in `/admins/{email}`) can `get`, `list`, `update`, or `delete` `/consultationRequests/{requestId}`.
4. Updates on `/consultationRequests/{requestId}` can only mutate `status`, `internalNote`, and `updatedAt`; `name`, `phone`, `interest`, `notes`, `source`, and `createdAt` are strictly immutable.
5. Only the bootstrapped owner (`christiankawan192@gmail.com` with `email_verified == true`) can `create` or `delete` entries in `/admins/{adminEmail}`, and cannot delete their own owner document.
6. Public visitors can `create` documents in `/customerReviews/{reviewId}` ONLY with `status == 'pendente'`, valid `author` (2..60 chars), `unitId` in `['cocais-shopping', 'parque-alvorada']`, integer `rating` (1..5), `comment` (10..320 chars), and server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
7. Public visitors can ONLY `get` or `list` `/customerReviews/{reviewId}` documents where `resource.data.status == 'aprovado'`; pending reviews are visible strictly to verified admins.
8. Only verified admins can `update` (mutating only `status` and `updatedAt`) or `delete` documents in `/customerReviews/{reviewId}`. Original `author`, `unitId`, `rating`, `comment`, and `createdAt` remain immutable.

## 2. Dirty Dozen Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Anonymous/non-admin `list` on `/consultationRequests` (PII scraping).
2. Anonymous/non-admin `get` on `/consultationRequests/{id}` (PII leak).
3. Signed-in random Google user with `email_verified: false` spoofing admin email.
4. Visitor `create` on `/consultationRequests/{id}` with ghost key `isAdmin: true` or `internalNote: "hacked"`.
5. Visitor `create` on `/consultationRequests/{id}` skipping initial state (`status: "concluido"`).
6. Visitor `create` on `/consultationRequests/{id}` with forged client `createdAt` != `request.time`.
7. Visitor `create` on `/consultationRequests/{id}` with 10KB junk `name` or `requestId` (Resource/DoW poisoning).
8. Visitor `create` on `/consultationRequests/{id}` with empty or >100 char `interest` value.
9. Non-admin `update` or `delete` on `/consultationRequests/{id}` or `/customerReviews/{id}`.
10. Admin `update` on `/consultationRequests/{id}` or `/customerReviews/{id}` attempting to alter immutable fields (`phone`, `rating`, `comment`, or `createdAt`).
11. Visitor `create` on `/customerReviews/{id}` attempting to self-approve (`status: "aprovado"`) or inject out-of-range rating (`6` or `0` or `"5"`), ghost key, or forged timestamp.
12. Public `get` or `list` of `/customerReviews` attempting to read `status == 'pendente'`, or read/write on any undeclared path.
