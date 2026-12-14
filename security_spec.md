# Storefront & Order Security Specification

## 1. Data Invariants
1. Only verified administrators (`ridalaribi26@gmail.com` with `email_verified == true`, UID present in `/admins/{uid}`, or lowercase verified email present in `/adminEmails/{emailKey}`) may create, modify, or delete `/storeConfig/{configId}` and `/products/{productId}`.
2. Public shoppers can read `/storeConfig/{configId}` and `/products/{productId}` without authentication so the storefront loads immediately.
3. Customer orders in `/orders/{orderId}` contain PII (`customerName`, `customerPhone`, `wilayaName`, `commune`, `shippingAddress`) and are readable only by the owning authenticated user (`customerUid == request.auth.uid`) or an admin. List queries are strictly enforced via `resource.data.customerUid == request.auth.uid || isAdmin()`.
4. Order creation supports guest checkout (`customerUid == 'guest'`) as well as signed-in users (`customerUid == request.auth.uid`), requiring initial status `'Pending'`, `'cod'` payment method, server timestamps (`createdAt == request.time && updatedAt == request.time`), and atomic creation of the non-PII `/orderStatus/{orderCode}` projection via `existsAfter(...)`.
5. Public order tracking reads `/orderStatus/{orderCode}` via `get` only (no `list` scraping) and contains zero PII.
6. `/adminEmails/{emailKey}` documents can only be listed, created, or deleted by verified admins, and single-document `get` is restricted to admins or the verified user checking their own lowercase email.

## 2. Dirty Dozen Adversarial Payloads
1. **Shadow field on StoreConfig**: `{ ...validConfig, isAdminOverride: true }` -> Rejected by `hasOnly(...)`.
2. **Unverified email admin spoof**: `auth.token.email = 'ridalaribi26@gmail.com'`, `email_verified = false` -> Rejected by `email_verified == true`.
3. **Oversized brandName (Denial of Wallet)**: `brandName: 'A'.repeat(500)` -> Rejected by `size() <= 60`.
4. **Unbounded sections array**: `sections: new Array(15).fill(...)` -> Rejected by `sections.size() <= 10`.
5. **Negative product price**: `price: -25` -> Rejected by `price >= 0`.
6. **Product ID poisoning**: `/products/${'x'.repeat(200)}` -> Rejected by `isValidId()`.
7. **Order PII snooping by another user**: `get /orders/order-1` where `customerUid != request.auth.uid` -> Rejected by `allow get`.
8. **Order list scraping without filter**: `list /orders` by non-admin -> Rejected unless `resource.data.customerUid == request.auth.uid`.
9. **Client-forged order status**: `create /orders/o1` with `status: 'Delivered'` -> Rejected by `status == 'Pending'`.
10. **Client-forged timestamp**: `create /orders/o1` with past `createdAt` -> Rejected by `createdAt == request.time`.
11. **Orphaned order without status projection**: `create /orders/o1` without batched `orderStatus` -> Rejected by `existsAfter(...)`.
12. **Privilege escalation into /admins or /adminEmails**: Non-admin user writes `/admins/${uid}` or `/adminEmails/attacker@evil.com` -> Rejected by `isAdmin()`.
