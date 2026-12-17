| Method | Path | Request | Success | Errors |
|---|---|---|---|---|
| POST | /api/auth/login | {email, password} | 200 {accessToken} + refresh cookie | 400 |
| POST | /api/auth/refresh | refresh cookie | 200 {accessToken} | 401 |
| POST | /api/auth/logout | none | 204 | |
| GET | /api/orders?page&limit | Bearer | 200 {items, page, totalPages} | 401, 503 |
| POST | /api/orders | Bearer, Idempotency-Key, {name} | 201 {id, name} | 400, 401, 422 |
| DELETE | /api/orders/:id | Bearer | 204 | 401 |
| POST | /api/payments | Bearer, Idempotency-Key, {orderId} | 201 {paymentId} | 400, 401 |
| POST | /api/reports | Bearer | none (demo endpoint) | 401, 429 + Retry-After |