# Primo Pizzeria — Security Specification (Phase 0)

## 1. Data Invariants
1. **Default-Deny Global Gate**: Every Firestore document path is denied by default unless explicitly permitted.
2. **Admin Verification**: Administrator access requires `request.auth != null`, `request.auth.token.email_verified == true`, and either a matching `/admins/{uid}` document or the bootstrapped owner email (`gabrielsommerfeld.eleven@gmail.com`).
3. **Catalog Integrity**: Categories, products, and `/config/store` are publicly readable for the storefront, and writable exclusively by verified admins.
4. **PII Isolation on Orders**: `/orders/{orderId}` stores customer names, phone numbers, and street addresses. Unauthenticated and non-admin authenticated users are strictly forbidden from `get`, `list`, `update`, or `delete` operations.
5. **Order Creation Law**: Public storefront customers may create an order only when `status == 'novo'`, `items` is a non-empty bounded list (`1 <= size <= 30`), numeric totals are non-negative and bounded, and server timestamps match `request.time`.
6. **Immutable Timestamps & Order Code**: `createdAt` and `orderCode` cannot change after creation; `updatedAt` must equal `request.time`.
7. **Shadow Field Rejection**: Every `create` rule enforces `keys().hasAll(...)` and `keys().hasOnly(...)` to block shadow fields (e.g., `isAdmin`, `paid`, `approved`).

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Anonymous Admin Escalation**: `setDoc(/admins/attacker, { uid: 'attacker', email: 'a@b.com', role: 'owner', createdAt: serverTimestamp() })`
2. **Unverified Admin Email Spoof**: Signed-in user with `email: 'gabrielsommerfeld.eleven@gmail.com'` and `email_verified: false` attempts `updateDoc(/config/store, ...)`
3. **Public Catalog Tampering**: Non-admin user attempts `updateDoc(/products/margherita, { basePrice: 0.01 })`
4. **Public Category Injection**: Non-admin user attempts `setDoc(/categories/hacked, { ... })`
5. **Order PII Scrape (List)**: Non-admin user runs `getDocs(collection(db, 'orders'))`
6. **Order PII Read (Get)**: Non-admin user runs `getDoc(doc(db, 'orders', 'existingOrder'))`
7. **Order Status Shortcut on Create**: Customer submits order with `status: 'concluido'`
8. **Shadow Field Injection on Order**: Customer submits order with extra field `paymentApproved: true`
9. **Empty or Oversized Items Array**: Customer submits order with `items: []` or `items.length === 31`
10. **Negative Total Tampering**: Customer submits order with `total: -50` or `subtotal: -10`
11. **Client Timestamp Forgery**: Customer submits order with `createdAt: new Date('2020-01-01')`
12. **ID Poisoning**: Write to `/products/` with a 200-character document ID containing spaces or special characters.
