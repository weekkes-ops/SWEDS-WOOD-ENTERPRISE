# Security Specification — SWEDS WOOD ENTERPRISE

## 1. Data Invariants
1. **Admin-Only Catalog & Services**: Only verified administrators (bootstrapped admin email `dgookt@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete documents in `/products` and `/services`.
2. **Public Catalog Discovery**: Visitors can read (`/products`, `/services`) without exposing any personal data.
3. **PII Isolation on Inquiries**: Customer inquiries (`/inquiries/{inquiryId}`) contain PII (`fullName`, `email`, `phone`, `location`). Anyone may submit a valid inquiry with `status == 'New'` and server timestamps, but ONLY admins may `get`, `list`, `update`, or `delete` inquiries.
4. **Immutable Ownership & Timestamps**: `createdBy` and `createdAt` are immutable once written; `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Payloads**: Every string, array, and document ID is strictly type-checked and size-bounded; shadow/extra fields are rejected via `keys().hasOnly(...)`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Non-admin creates a `/products/{id}` document -> `PERMISSION_DENIED`.
2. Non-admin updates a `/services/{id}` price or photo -> `PERMISSION_DENIED`.
3. Unverified email spoof matching admin email creates `/products/{id}` -> `PERMISSION_DENIED`.
4. Admin submits `/products/{id}` with shadow field `isFeaturedHack: true` -> `PERMISSION_DENIED`.
5. Admin submits `/products/{id}` with invalid ID (`bad id with spaces` or >128 chars) -> `PERMISSION_DENIED`.
6. Non-admin attempts `get` or `list` on `/inquiries` -> `PERMISSION_DENIED`.
7. Visitor submits `/inquiries/{id}` with `status: 'Completed'` (state shortcutting) -> `PERMISSION_DENIED`.
8. Visitor submits `/inquiries/{id}` with client-forged `createdAt` timestamp -> `PERMISSION_DENIED`.
9. Visitor submits `/inquiries/{id}` with >30 items in `itemsSummary` array -> `PERMISSION_DENIED`.
10. Non-admin attempts to write to `/admins/{uid}` (privilege escalation) -> `PERMISSION_DENIED`.
11. Admin updates `/products/{id}` modifying `createdAt` or `createdBy` -> `PERMISSION_DENIED`.
12. Unauthenticated user attempts `delete` on `/products/{id}` or `/services/{id}` -> `PERMISSION_DENIED`.
