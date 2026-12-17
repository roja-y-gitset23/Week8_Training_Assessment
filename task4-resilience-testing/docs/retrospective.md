# API Integration Retrospective
## What worked
One Axios instance kept auth, refresh and retry rules in one place. MSW tested real requests without a backend.
## Challenges
Retries can duplicate writes, so only safe or idempotency-keyed requests are retried.
Parallel 401s had to share one refresh call.
## Trade-offs
The access token stays in memory and the refresh token in an httpOnly cookie, so a reload asks for login again.
In-memory server data is lost on restart.
## Next improvements
Persistent database, refresh token rotation, CSRF protection, deployed HTTPS and CI.