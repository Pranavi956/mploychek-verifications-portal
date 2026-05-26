# MPloyChek Verifications Portal — Code Challenge Submission

A single-page application built for the **NSQTech / MPloyChek** Software Engineer
Intern code challenge.

It is a small, role-based "verifications portal" — the kind of internal tool a
background-verification company actually uses. A user logs in with a role
(`Admin` or `General User`), sees verification records appropriate to that
role, and (if Admin) can manage the users of the portal.

The stack is **Angular 17 + TypeScript** on the frontend and **Node.js + Express
+ TypeScript** on the backend, with a JSON file acting as the dummy database.

---

## Demo credentials

After the first time the backend starts, it seeds three users:

| Role          | User ID  | Password   |
|---------------|----------|------------|
| Admin         | admin    | admin123   |
| General User  | pranavi  | pass123    |
| General User  | rohan    | pass123    |

---

## How to run it

You need **Node.js 18+** installed locally.

### 1. Start the backend

```bash
cd backend
npm install
npm run build
npm start
```

Backend listens on `http://localhost:3000`.

For development with auto-reload:

```bash
npm run dev
```

### 2. Start the frontend (in a second terminal)

```bash
cd frontend
npm install
npm start
```

Frontend serves on `http://localhost:4200` and proxies API calls to the backend.
Open `http://localhost:4200` in your browser and log in with one of the demo
accounts above.

---

## How each challenge requirement is met

| Requirement                                              | Where it lives                                                                 |
|----------------------------------------------------------|--------------------------------------------------------------------------------|
| Angular 12+ SPA                                          | `frontend/` — Angular **17** with **standalone components** (no NgModules).    |
| Node.js / TypeScript source                              | `backend/src/server.ts` (Express in TS) and `frontend/src` (Angular in TS).    |
| Login with User ID, Password, Role                       | `frontend/.../pages/login/` and `backend/src/routes/auth.ts`.                  |
| Dummy API for login (storage in local JSON DB)           | `backend/src/store.ts` reads/writes `backend/data/users.json`.                 |
| Roles: General User and Admin                            | See `Role` type in both `backend/src/types.ts` and `frontend/.../user.model.ts`. |
| Logged-in page shows user details                        | `frontend/.../pages/dashboard/` — header shows name, userId, role, department. |
| API call to get records, table format                    | `frontend/.../services/record.service.ts` -> `backend/src/routes/records.ts`.  |
| Records reflect access level                             | General Users see only their assigned records; Admin sees everything (`getRecordsForUser`). |
| Admin: manage users in the DB                            | `frontend/.../pages/admin-users/` — full create/edit/delete with side form.    |
| Delay-in-API mechanism using parameter                   | `backend/src/middleware/delay.ts` — pass `?delay=2000` on any /api request.    |
| Showcase async processing on dashboard load              | Dashboard calls records API with delay (default 1500 ms), shows spinner, also exposes 0/1.5/3/5 s buttons that re-fire the call. |
| User Service + app load to modularize code               | `frontend/.../services/` and `APP_INITIALIZER` in `frontend/.../app.config.ts`. |
| Cloud framework knowledge                                | Backend storage is abstracted in `backend/src/store.ts` — swap the JSON read/write helpers for AWS DynamoDB / MongoDB without touching routes. |
| Creative design, clean architecture                      | Standalone components, route-level lazy-loading, functional HTTP interceptor + functional guards, signals-based state in services. |

---

## Project structure

```
nsqtech-challenge/
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── data/                       <- generated on first run (users.json, records.json)
│   └── src/
│       ├── server.ts               <- Express bootstrap + routes wiring
│       ├── types.ts                <- shared TS types (User, Role, BgvRecord, JwtPayload)
│       ├── store.ts                <- JSON-file backed "DB" with CRUD helpers + seeding
│       ├── middleware/
│       │   ├── auth.ts             <- JWT sign/verify, requireAuth, requireRole guards
│       │   └── delay.ts            <- configurable async-delay middleware (the spec asks for this)
│       └── routes/
│           ├── auth.ts             <- POST /api/auth/login, GET /api/auth/me
│           ├── users.ts            <- /api/users CRUD (Admin only)
│           └── records.ts          <- GET /api/records (role-aware)
└── frontend/
    ├── package.json
    ├── angular.json
    ├── tsconfig.json
    └── src/
        ├── index.html
        ├── main.ts                 <- bootstrapApplication entry
        ├── styles.scss             <- global resets
        ├── environments/environment.ts
        └── app/
            ├── app.component.ts    <- top bar + <router-outlet/>
            ├── app.config.ts       <- provideRouter, provideHttpClient(withInterceptors), APP_INITIALIZER
            ├── app.routes.ts       <- lazy-loaded routes with functional guards
            ├── models/user.model.ts
            ├── services/
            │   ├── auth.service.ts        <- login/logout, exposes signals (user, isAuthenticated, isAdmin)
            │   ├── user.service.ts        <- /api/users CRUD
            │   └── record.service.ts      <- /api/records with optional delay param
            ├── interceptors/
            │   └── auth.interceptor.ts    <- attaches JWT, logs out on 401
            ├── guards/
            │   └── auth.guard.ts          <- authGuard + adminGuard (functional)
            └── pages/
                ├── login/                 <- reactive forms, role dropdown, demo-fill buttons
                ├── dashboard/             <- records table, role-aware copy, delay controls
                └── admin-users/           <- users table + side panel form (create / edit / delete)
```

---

## Things worth pointing to during the evaluation

1. **Modern Angular**: standalone components, `provideRouter`, functional
   interceptors and guards, signals-based service state — the file count is
   small for an app of this scope precisely because of these patterns.

2. **Modularity by feature**:
   - `services/` are framework-only, no UI.
   - `guards/` and `interceptors/` are tiny functional units.
   - `pages/` each own their template + scss alongside the component.

3. **App-load wiring** (the spec mentions it specifically): see
   `app.config.ts` — `APP_INITIALIZER` runs the auth bootstrap before the
   router decides where to send the user, so refresh-and-still-logged-in works.

4. **Async demo**: open the dashboard, hit any of the 0 / 1.5s / 3s / 5s chips
   in the top right. Each click re-issues the records API with a
   `?delay=<ms>` query param. The spinner UI proves the table is loaded
   asynchronously and the page handles slow responses gracefully.

5. **Role-aware data**: log in as `pranavi` and you see 3 records assigned to
   you. Log in as `admin` and you see all 6.

6. **Security**: passwords are hashed with bcrypt before being written to
   the JSON file. JWTs expire in 12h. The Angular interceptor automatically
   logs the user out on a 401.

---

## API quick reference

| Method  | Path                  | Auth        | Notes                                                       |
|---------|-----------------------|-------------|-------------------------------------------------------------|
| GET     | `/api/health`         | none        | Liveness probe                                              |
| POST    | `/api/auth/login`     | none        | body: `{ userId, password, role }` -> `{ token, user }`     |
| GET     | `/api/auth/me`        | Bearer      | Current user details                                        |
| GET     | `/api/records`        | Bearer      | Role-aware list of verification records                     |
| GET     | `/api/users`          | Admin       | All users                                                   |
| POST    | `/api/users`          | Admin       | Create user                                                 |
| PUT     | `/api/users/:id`      | Admin       | Update user (`password` is optional on update)              |
| DELETE  | `/api/users/:id`      | Admin       | Remove user                                                 |

Any request can carry `?delay=<ms>` (or the `X-Api-Delay` header) to simulate
a slow network — clamped at 10s.

---

## Notes

- The JSON store re-seeds itself the first time the backend starts (it only
  seeds when the files are empty), so you can delete `backend/data/*.json`
  to reset.
- `store.ts` is the only module that touches the filesystem. To migrate to
  MongoDB or DynamoDB, only `store.ts` would change — the routes and the
  rest of the app stay identical.
- Code in this repository is original. No copy-pasted boilerplate from public
  GitHub repos.
