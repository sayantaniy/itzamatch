# Authentication Flow

## Overview

ItzAmatch supports email/password authentication and Google Identity Services
sign-in. Authentication is session-based: the FastAPI backend issues a JWT,
stores it in an HttpOnly `access_token` cookie, and reads that cookie for
protected requests.

The browser does not store the JWT or Google ID token in browser storage.

## Frontend Proxy

The Next.js application exposes same-origin auth routes under `/api/auth/*`.
Each request is forwarded to the corresponding FastAPI endpoint:

| Browser route | Backend route | Method |
| --- | --- | --- |
| `/api/auth/register` | `/auth/register` | `POST` |
| `/api/auth/login` | `/auth/login` | `POST` |
| `/api/auth/google` | `/auth/google` | `POST` |
| `/api/auth/me` | `/auth/me` | `GET` |
| `/api/auth/logout` | `/auth/logout` | `POST` |

The proxy forwards request cookies and, for login or logout responses,
forwards the backend `Set-Cookie` header. Browser requests use
`credentials: include` for same-origin cookie handling.

The backend allows the local frontend at `http://localhost:3000` and the
deployed frontend at `https://itzamatch.vercel.app`.

## Email and Password Registration

1. The frontend sends `name`, `email`, and `password` to
   `/api/auth/register`.
2. The Next.js proxy forwards the JSON payload to `/auth/register`.
3. The backend returns `409 Conflict` if the email is already registered.
4. A successful registration stores the name, email, and Argon2 password hash.
   Registration does not issue a session cookie.
5. The user then signs in with email and password.

## Email and Password Login

1. The frontend sends `email` and `password` to `/api/auth/login`.
2. The backend verifies the password against the stored Argon2 hash.
3. Invalid credentials return `401 Unauthorized`.
4. A successful login creates a JWT containing the numeric user ID as `sub`.
5. The backend sets the `access_token` HttpOnly cookie:
   - Lifetime: 30 minutes
   - `secure`: disabled for local HTTP development
   - `samesite`: `lax`
   - Path: `/`
6. The frontend calls `/api/auth/me` to load the authenticated user profile.

## Google Sign-In

1. The frontend initializes Google Identity Services with
   `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.
2. Google returns an ID token to the browser.
3. The frontend sends the token as `{ "id_token": "..." }` to
   `/api/auth/google`.
4. The Next.js proxy forwards it to `/auth/google`.
5. The backend verifies the token with `GOOGLE_CLIENT_ID` and requires a
   verified email address.
6. The backend searches for the user by Google subject identifier, then by
   email:
   - A matching Google subject is reused.
   - A matching email is linked to the Google subject.
   - A new user is created when no user matches.
7. The backend creates the same JWT cookie used for password login.
8. The frontend calls `/api/auth/me` and then redirects to the requested
   protected route.

## Session and Profile Checks

The frontend `AuthProvider` calls `/api/auth/me` when it initializes. A
`401 Unauthorized` response is treated as an unauthenticated state.

The backend reads `access_token` from the request cookie and verifies:

- JWT signature
- Expiration
- Presence of a `sub` value
- Existence of the referenced user

The `access_token` cookie is therefore required for protected backend routes.

## Protected Resume Routes

Resume operations use the same `get_current_user` dependency:

- `POST /resume/upload`
- `GET /resume/my-resumes`
- `GET /resume/{resume_id}`
- `PUT /resume/{resume_id}`
- `DELETE /resume/{resume_id}`

The backend restricts resume data by the authenticated user ID. A resume
cannot be read, changed, or deleted by another account.

## Logout

1. The frontend calls `/api/auth/logout`.
2. The backend deletes the `access_token` cookie.
3. The frontend clears its in-memory user state and switches to the
   unauthenticated state.
