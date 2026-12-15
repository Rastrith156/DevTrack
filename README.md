# DevTrack

DevTrack is a small MERN project management dashboard that gives developers one place to organize projects, track their status, and review progress at a glance.

The current assessment scope includes **Project CRUD**. Task CRUD is outside the assessment scope and is not implemented.

## Features

- Create, list, view, update, and delete projects.
- Record a project name, optional description, and status: `active`, `on-hold`, or `completed`.
- View total and status-based project statistics.
- See database connection status and loading, empty, success, and error states.
- Use project forms and detail pages with responsive layouts.
- Persist project records in MongoDB through the Express API.

## Technology stack

- **MongoDB** — project data persistence.
- **Express 5** — HTTP API and routing.
- **React 19** — user interface.
- **Node.js** — backend runtime.
- **Mongoose** — MongoDB schema, validation, and queries.
- **Vite** — frontend development server and production build.
- **Axios** — frontend HTTP client.
- **React Router** — client-side navigation.

## Architecture and request flow

The React application calls the API through the shared Axios client in `client/src/api/projects.js`. Express parses JSON requests and routes `/api/projects` traffic to the Project router. The controller validates request data and IDs, then uses the Mongoose Project model to read or write MongoDB. The controller returns a JSON response to the client.

```text
React page/component
  → Axios API client
  → Express JSON/CORS middleware
  → Project route
  → Project controller and validation
  → Mongoose Project model
  → MongoDB
  ← JSON response and HTTP status
```

The dashboard loads health and project data separately, derives the statistics from the returned projects, and renders the project list. Create and edit share a form component. The detail page supports viewing a project and deleting it after browser confirmation.

## Project structure

```text
.
├── .gitignore
├── README.md
├── client/
│   ├── .env.example
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── README.md
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── api/
│       │   └── projects.js
│       ├── assets/
│       │   ├── hero.png
│       │   ├── react.svg
│       │   └── vite.svg
│       ├── components/
│       │   ├── ProjectCard.jsx
│       │   ├── ProjectForm.jsx
│       │   └── StatCard.jsx
│       └── pages/
│           ├── DashboardPage.jsx
│           ├── ProjectDetailsPage.jsx
│           └── ProjectFormPage.jsx
├── server/
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   ├── index.js
│   ├── controllers/
│   │   └── projectController.js
│   ├── models/
│   │   └── Project.js
│   └── routes/
│       └── projectRoutes.js
└── screenshots/
    ├── dashboard.png
    ├── create-project.png
    ├── project-details.png
    └── edit-update.png
```

## Prerequisites and setup

Install Node.js, npm, Git, and MongoDB Community Server. Start MongoDB locally before starting the backend.

From the repository root in PowerShell, copy the example environment files:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Configure the server environment in `server/.env`:

```properties
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/devtrack
```

Configure the frontend API base URL in `client/.env`:

```properties
VITE_API_URL=http://localhost:5000/api
```

Adjust these values for your local environment if needed. Keep real credentials in local `.env` files; do not commit them.

Install the locked dependencies from the repository root:

```powershell
npm --prefix server ci
npm --prefix client ci
```

## Running the application

Start the backend and frontend in **separate PowerShell terminals**, from the repository root.

Backend:

```powershell
npm --prefix server run dev
```

Frontend:

```powershell
npm --prefix client run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`. The backend health endpoint is `http://localhost:5000/api/health`.

Create a production frontend bundle with:

```powershell
npm --prefix client run build
```

## Project API

All Project endpoints use the `/api/projects` prefix. Successful responses use this shape:

```json
{
  "success": true,
  "message": "Project created successfully.",
  "data": {
    "_id": "project-object-id",
    "name": "Website redesign",
    "description": "Refresh the product site",
    "status": "active",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "__v": 0
  }
}
```

The `data` value contains a project or an array of projects. Project documents include MongoDB `_id`, `name`, `description`, `status`, `createdAt`, `updatedAt`, and Mongoose's `__v` version field.

| Method | Endpoint | Example request | Success | Other handled responses |
|---|---|---|---|---|
| `POST` | `/api/projects` | JSON body with `name`, optional `description`, and optional `status` | `201 Created` | `400` invalid project data; `500` unexpected server failure |
| `GET` | `/api/projects` | `GET /api/projects` | `200 OK` | `500` unexpected server failure |
| `GET` | `/api/projects/:id` | `GET /api/projects/PROJECT_ID` | `200 OK` | `400` invalid ID; `404` project not found; `500` unexpected server failure |
| `PUT` | `/api/projects/:id` | JSON body with one or more of `name`, `description`, and `status` | `200 OK` | `400` invalid ID or project data; `404` project not found; `500` unexpected server failure |
| `DELETE` | `/api/projects/:id` | `DELETE /api/projects/PROJECT_ID` | `200 OK` | `400` invalid ID; `404` project not found; `500` unexpected server failure |

These PowerShell examples assume the backend is running. The update example changes only the status; the endpoint also accepts partial updates to the other allowed fields.

```powershell
$base = 'http://localhost:5000/api/projects'

$body = @{
  name = 'Website redesign'
  description = 'Refresh the product site'
  status = 'active'
} | ConvertTo-Json

$created = Invoke-RestMethod -Method Post -Uri $base `
  -ContentType 'application/json' -Body $body
$id = $created.data._id

$projects = Invoke-RestMethod -Method Get -Uri $base
$project = Invoke-RestMethod -Method Get -Uri "$base/$id"

$updateBody = @{
  status = 'on-hold'
} | ConvertTo-Json
$updated = Invoke-RestMethod -Method Put -Uri "$base/$id" `
  -ContentType 'application/json' -Body $updateBody

$deleted = Invoke-RestMethod -Method Delete -Uri "$base/$id"
```

The health endpoint is `GET /api/health`. It returns HTTP `200` and reports the database state as `Connected` or `Disconnected`.

Handled Project API errors use this shape:

```json
{
  "success": false,
  "message": "Project not found."
}
```

## Validation and error handling

The server accepts only `name`, `description`, and `status` in Project create and update requests. Values must be strings and are trimmed. Project creation requires a non-empty name; status must be `active`, `on-hold`, or `completed`. Updates must contain at least one valid field. Unknown fields, MongoDB operator keys, dotted keys, and invalid values are rejected with HTTP `400`. Updates apply only validated fields using a server-built `$set`.

Malformed MongoDB ObjectIds return `400`; valid-format IDs that do not identify an existing project return `404`. Mongoose validation errors are returned as `400`. Unexpected controller errors are logged server-side and return `500` with a generic message.

Project controller responses use `{ "success": false, "message": "..." }` for handled errors. There is no application-wide JSON error handler for malformed JSON or unmatched routes, so those errors may use Express's default response behavior instead.

## Testing and verification evidence

The following checks are recorded in the CodeZero development-session history. They were manual or command-line checks, not a committed automated test suite.

- **Backend API:** The session reports testing create, list, retrieve-by-ID, update, and delete against the MongoDB-backed API. It also reports checks for invalid input and status, invalid IDs, missing projects, empty updates, unknown fields, operator/dotted keys, and a read-back confirming created data was stored.
- **Frontend lint and production build:** The session reports both commands passed:

  ```powershell
  npm --prefix client run lint
  npm --prefix client run build
  ```

- **Manual Edge verification:** The session reports checks for dashboard statistics and records, create and persistence after refresh, view/edit/delete, delete confirmation and cancellation, loading/empty/success/error/offline states, and desktop/mobile layout. After the stylesheet fix, the session reports the dashboard grid was active at 1440px and 375px.

There are no automated test scripts or test/spec files in the current repository. These reported checks should not be read as automated regression coverage.

## CodeZero development record

CodeZero was used during development. The work-item IDs below identify the recorded activities. Verification notes distinguish session-reported checks from independent user evidence.

1. **Backend Project CRUD — work item `6b20f023a25f3964b64ae3c7`.** CodeZero planned and tracked the Project model, controller, routes, Express integration, and live API checks. Its task record marks those steps complete. The session reports API and MongoDB persistence checks. The user later reviewed the implementation and requested a final pre-commit review; no separate user-run API test log is included in the repository.
2. **Backend input-validation hardening.** In the CodeZero development session, the controller was updated to use an explicit field allowlist, reject unsafe/unknown keys and empty updates, trim and validate strings, and build `$set` updates from validated fields. The user specified the scope and requested the exact diff and test evidence. The session reports the corresponding live checks; no automated test artifact or separate user-run result is included.
3. **React API integration and project dashboard — work item `6b20fd2dcefa7ecc4367c1b5`.** CodeZero tracked the API client, dashboard/listing, and create/view/edit/delete workflow tasks. The session reports lint/build and browser verification. The repository does not contain automated UI tests or saved browser-test output.
4. **Responsive stylesheet fix.** The user supplied Edge evidence that the dashboard stylesheet was not loaded at desktop and mobile widths. CodeZero added the stylesheet import once and reported lint/build and post-fix Edge checks at both widths. The initial issue was independently identified by the user; the recorded post-fix checks were performed in the CodeZero session.

The work-item records and plans are in CodeZero; they are not test files committed in this repository.

## Known limitations

- Authentication, authorization, and per-user project isolation are not implemented.
- The backend uses permissive CORS and has no production deployment configuration.
- The server starts listening before the MongoDB connection succeeds; a failed connection is logged, but the API process may remain running while database operations fail.
- The health endpoint reports database connection state in its response body but always returns HTTP `200`.
- There is no automated test suite or application-wide JSON error middleware.
- Four screenshots are included; no demo recording or live deployment exists.
- The `client/README.md` remains the Vite template README.

## Screenshots and demo

The following original screenshots were captured during manual browser testing:

### Dashboard

![DevTrack dashboard showing project statistics and the project list](screenshots/dashboard.png)

### Create project

![DevTrack create project form](screenshots/create-project.png)

### Project details

![DevTrack project details page](screenshots/project-details.png)

### Edit and update

![DevTrack dashboard after a project update](screenshots/edit-update.png)

No demo recording or live deployment is included.
