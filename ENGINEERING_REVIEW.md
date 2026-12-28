# Engineering Review

Date: 2026-12-26

## Changes made in this branch

- Aligned the access-token lifetime with the 15-minute access-cookie lifetime.
- Removed the hard-coded PostgreSQL password fallback.
- Aligned the default PostgreSQL port with the repository's environment example.

## Remaining security work

1. **Refresh-token reuse:** the refresh-token helper previously contained a TODO about preventing reuse. Implement rotation with server-side token hashes and revoke the old token after each successful refresh.
2. **Account/session revocation:** the access middleware currently reloads the user's role but does not check account status or a token-version/session-revocation value.
3. **CSRF:** the app uses cookie authentication. Review CSRF protection for state-changing endpoints and ensure cookie SameSite/Secure settings match the deployment topology.
4. **WebSocket authorization:** verify socket authentication checks account status and session revocation, not only JWT validity.
5. **Rate limits:** add limits to login, verification-code, forgot-password, reset-password, and refresh routes.

## Performance and architecture

- Add pagination to user and booking lists.
- Keep controllers thin and move booking rules into domain services.
- Use transactions for multi-step booking state changes and prevent double-booking with database constraints/locking.
- Profile frequent queries before adding indexes.
- Add integration tests for booking concurrency, ownership, and role permissions.

## Validation status

No tests, builds, migrations, or dependency audits were run in this source-only review. Verify refresh-token rotation, cookie behavior, and concurrent booking scenarios in staging before merge.
