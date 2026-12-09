# Frontend Authentication & Data Isolation Strategy

**AutoInspect AI — Branch 1**  
**Document Date:** November 8, 2026 (Completed through Step 40)

---

## 1. Architecture Decision: In-Memory Bearer Token Storage

### Evaluation of Approaches

#### Option A: HttpOnly Secure SameSite Cookies
- **Pros:** Inaccessible to client JavaScript; mitigated XSS exfiltration.
- **Cons:** Requires complex cross-site CSRF token exchange and synchronization across development/production hosts; requires backend router restructuring to inject and parse cookies rather than Bearer headers; conflicts with the existing OAuth2PasswordBearer backend dependencies.

#### Option B: In-Memory Bearer Token Storage (Selected)
- **Architecture:** JWT access tokens and user session identities are stored strictly in JavaScript runtime closure memory (`api.ts` module state) and React context/state (`App.tsx`).
- **Security Advantages:**
  - **Zero Disk Persistence:** Token is never written to `localStorage` or `sessionStorage`, completely immunizing against XSS-based storage harvesting.
  - **No Multi-User Residue:** Full page refresh or tab close instantly purges the token from memory, ensuring that subsequent users on shared devices cannot access stale sessions.
  - **No CSRF Surface:** Because tokens are transmitted explicitly in the `Authorization: Bearer <token>` HTTP header rather than automatically attached by the browser like ambient cookies, the application is inherently immune to Cross-Site Request Forgery (CSRF).
  - **Full Backend Harmony:** Fits the existing FastAPI `OAuth2PasswordBearer` and JWT validation dependencies without any contract disruption.
- **Trade-off:**
  - Hard browser refresh requires re-authentication. For an enterprise damage inspection platform handling sensitive customer records, vehicles, and insurance repair estimates, this enhanced security posture is preferable.

---

## 2. Implementation Overview by Batch

### Batch 2 (Steps 28–33): Authentication & Session Lifecycle
- **Step 28 (Connect Login Screen):** Connected `LoginScreen.tsx` to `POST /api/auth/login`. Added input validation, loading states, error categorization (401, 422, 0, 500), and typed handover.
- **Step 29 (Connect Registration Screen):** Created `RegisterScreen.tsx` and connected to `POST /api/auth/register`. Enforced password constraints (8–128 chars), confirmation matching, duplicate account handling (HTTP 409), and forced customer role creation.
- **Step 30 (Secure Session Management):** In-memory token management in `src/services/api.ts` (`setAuthToken`, `getAuthToken`, `clearAuthToken`, `logout`). Token purged immediately upon logout.
- **Step 31 (Centralized Authenticated Requests):** `request()` wrapper in `api.ts` automatically attaches `Authorization: Bearer <token>` to protected endpoints (`/api/vehicles`, `/api/inspections`, `/api/auth/me`). Public endpoints omit auth header. Zero logging of credentials.
- **Step 32 (Session Expiry & 401/403 Handling):** On protected 401, clears token, purges cached state, routes to login with explicit expiry banner, and prevents duplicate redirect loops. On 403 Forbidden, surfaces access-denied error without logging user out.
- **Step 33 (Role-Aware Frontend Behavior):** Roles (`admin` vs `customer`) derived strictly from backend-verified `currentUser.role`. Customer sees isolated dashboard and personal records; admin sees fleet overview console.

### Batch 3 (Steps 34–36): Frontend Data Isolation & E2E Workflows
- **Step 34 (Secure Local Storage):** Created `src/utils/storage.ts`. All cached vehicles, inspections, settings profiles, and notification preferences use namespaced keys: `autoinspect_u${userId}_*`. Added startup purge of legacy un-scoped keys (`purgeLegacyStorage()`). Added complete cache purge on logout and 401 session expiry (`purgeUserData()`). Eliminated mock demo fallbacks across all screens for authenticated users.
- **Step 35 (Customer Data Isolation):** Verified backend and frontend resource scoping. Customer access restricted to owned records. Non-API resources (damages, images, reports, repair estimates) derived from authorized in-memory models.
- **Step 36 (Complete End-to-End Workflow Verification):** Automated verification of customer and administrator user journeys, state transitions, and multi-user cross-tenant isolation.

### Batch 4 (Steps 37–40): Security Hardening & Final Verification
- **XSS Mitigation:** Confirmed zero occurrences of `dangerouslySetInnerHTML`. React JSX auto-escapes all rendered text.
- **Credential Exposure Audit:** Confirmed zero tokens or passwords stored in `localStorage`/`sessionStorage` or logged to console.
- **File Upload Security:** `NewInspection.tsx` enforces client-side file validation:
  - Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`
  - Allowed extensions: `.jpg`, `.jpeg`, `.png`, `.webp`
  - Maximum file size: $15\text{ MB}$ per image
- **Settings Scoping:** Dynamic profile initialization and namespaced caching in `Settings.tsx` (`autoinspect_u${userId}_settings_profile` and `autoinspect_u${userId}_settings_notifications`).
