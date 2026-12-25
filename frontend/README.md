# Frontend

## Authentication setup

- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`: the existing Google OAuth web client ID.
- `BACKEND_API_URL`: backend origin used by the same-origin auth proxy.
  It defaults to `http://localhost:8000`; `NEXT_PUBLIC_API_URL` is supported
  as a fallback for existing deployments.

The browser calls the Next.js `/api/auth/*` proxy with credentials included.
The proxy forwards auth requests and the backend's HttpOnly cookie, keeping
session cookies first-party to the frontend. Google Identity Services returns
an ID token to the frontend callback, which exchanges it with the existing
`POST /auth/google` endpoint. Tokens are never persisted in browser storage.

## Frontend structure

```text
src/
├── app/                 # App Router pages and auth API proxy
├── components/          # Reusable auth and home UI
├── config/              # Client-safe and server-only configuration
├── constants/           # Route constants
├── context/             # Central authentication state
├── hooks/               # Typed context hooks
├── layouts/             # Public, auth, and protected layouts
├── services/            # API client and auth endpoint methods
├── types/               # Shared frontend types
└── utils/               # Redirect and URL-safety utilities
```