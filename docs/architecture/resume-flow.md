# Resume Flow

## Overview

The resume feature lets an authenticated user upload, list, view, replace, and
delete PDF resumes. The frontend sends the file through a same-origin Next.js
API proxy; the FastAPI backend validates the PDF, extracts its text with
PyMuPDF, and stores the filename and extracted text in PostgreSQL.

Job matching is not yet implemented in this flow. The current system returns
the extracted text and does not generate embeddings or recommendations.

## Components

```mermaid
flowchart LR
    Browser[Browser UI] --> Service[resumeService]
    Service --> Proxy[Next.js resume API proxy]
    Proxy --> API[FastAPI resume routes]
    API --> Auth[get_current_user]
    API --> Validator[PDF validator]
    Validator --> Parser[PyMuPDF text extraction]
    API --> DB[(PostgreSQL)]
```

- `HomePage.tsx` handles file selection and resume actions.
- `resume-service.ts` validates API response shapes and calls
  `/api/resume/*`.
- The Next.js route in `src/app/api/resume/[...path]/route.ts` forwards
  allowed resume requests to the backend.
- FastAPI resume routes enforce authentication and user ownership.
- `validate_pdf.py` checks upload format and size.
- `resume_parser.py` extracts selectable text from each PDF page.
- The `Resume` SQLAlchemy model stores the file metadata and extracted text.

## Frontend Entry Point

The home page only allows authenticated users to upload resumes. When a file is
selected, the frontend checks:

- The file type is `application/pdf` or the filename ends in `.pdf`.
- The file is no larger than 5 MB.

The frontend uses `FormData` with a field named `file`. This payload is sent
with `POST` for a new upload or `PUT` for a replacement.

The frontend also:

- Loads saved resumes after authentication.
- Views extracted text for a selected resume.
- Replaces an existing resume with a new PDF.
- Deletes a saved resume.
- Reloads the saved-resume list after upload, replacement, or deletion.

## Same-Origin Proxy

The browser calls endpoints under `/api/resume/*`. The Next.js proxy accepts:

| Browser route | Method | Backend route |
| --- | --- | --- |
| `/api/resume/upload` | `POST` | `/resume/upload` |
| `/api/resume/my-resumes` | `GET` | `/resume/my-resumes` |
| `/api/resume/{id}` | `GET` | `/resume/{id}` |
| `/api/resume/{id}` | `PUT` | `/resume/{id}` |
| `/api/resume/{id}` | `DELETE` | `/resume/{id}` |

The proxy forwards the `Cookie` header so FastAPI can authenticate the request.
For `POST` and `PUT`, it forwards the multipart content type and file body.
Unsupported paths or methods return `404`, and a backend connection failure
returns `502`.

## Upload Flow

```mermaid
sequenceDiagram
    actor User
    participant UI as HomePage
    participant Proxy as Next.js Proxy
    participant API as FastAPI
    participant Auth as Auth Dependency
    participant DB as PostgreSQL

    User->>UI: Select a PDF
    UI->>UI: Check PDF type and 5 MB limit
    UI->>Proxy: POST /api/resume/upload
    Proxy->>API: POST /resume/upload multipart file
    API->>Auth: Read access_token cookie
    Auth-->>API: Authenticated user
    API->>API: Validate content type, size, and PDF signature
    API->>API: Extract text with PyMuPDF
    API->>API: Check text length and non-empty content
    API->>DB: Insert resume for user
    DB-->>API: Resume ID
    API-->>Proxy: Message, resume_id, filename
    Proxy-->>UI: Upload response
    UI->>Proxy: GET /api/resume/my-resumes
    UI->>Proxy: GET /api/resume/{resume_id}
```

### Validation

Before extraction, the backend requires:

- `application/pdf` content type.
- A file no larger than 5 MB.
- A file beginning with the `%PDF-` signature.
- Extracted text no longer than 100,000 characters.
- At least some non-whitespace extracted text.

Scanned PDFs or PDFs without selectable text fail because PyMuPDF cannot
produce usable text.

## Resume Storage

The `resumes` table stores:

| Field | Purpose |
| --- | --- |
| `id` | Primary resume identifier |
| `user_id` | Foreign key to the owning user |
| `filename` | Original uploaded filename |
| `extracted_text` | Text returned by PyMuPDF |

The original PDF bytes are not stored. Only the filename and extracted text
are persisted.

## List, View, Replace, and Delete

### List

`GET /resume/my-resumes` returns only the authenticated user's resume ID and
filename. Extracted text is omitted from the list response.

### View

`GET /resume/{resume_id}` returns the resume ID, filename, and extracted text.
The backend verifies both the resume ID and the authenticated user ID.

### Replace

`PUT /resume/{resume_id}` validates and extracts text from a new PDF, then
updates only the matching resume that belongs to the authenticated user. It
updates the filename and extracted text in place.

### Delete

`DELETE /resume/{resume_id}` deletes the matching resume only when it belongs
to the authenticated user.

## Error Behavior

The backend returns:

- `400` for invalid PDF type, oversize files, invalid signatures, extraction
  failures, empty text, or text exceeding 100,000 characters.
- `401` when no valid authenticated session is available.
- `404` when a resume does not exist or is not owned by the current user.
- `502` from the Next.js proxy when the backend is unavailable.

All frontend resume operations show an error message when the API request
fails.