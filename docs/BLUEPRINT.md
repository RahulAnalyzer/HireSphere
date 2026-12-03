# HireSphere – Project Blueprint

> **Implementation note:** the code in this repo follows this blueprint with a few simplifications: one `DashboardLayout` (nav by role) replaces three role layouts; job search uses regex instead of a text index; local-disk uploads in dev; an extra `Report` model backs the admin reports flow. See `CLAUDE.md` decisions log.

> An Applicant Tracking System (ATS) on the MERN stack: job discovery → application → review → interview → evaluation → final selection.

---

## 1. Architecture at a glance

```
┌──────────────────────────┐        HTTPS / JSON (JWT in Authorization header)
│  React SPA (Vercel)      │ ───────────────────────────────────────────────┐
│  Redux Toolkit + Router  │                                                │
└──────────────────────────┘                                                ▼
                                                        ┌────────────────────────────────┐
                                                        │ Express API (Render)           │
                                                        │ routes → middleware →          │
                                                        │ controllers → services → models│
                                                        └──────┬───────────────┬─────────┘
                                                               │               │
                                                  ┌────────────▼───┐   ┌───────▼─────────┐
                                                  │ MongoDB Atlas  │   │ Cloudinary / S3 │
                                                  │ (Mongoose)     │   │ resumes, logos  │
                                                  └────────────────┘   └─────────────────┘
```

**Request lifecycle (backend):**
`route → authenticate (JWT) → authorize(role) → validate (Joi/Zod) → controller → service → model → response formatter → errorHandler`

**Design rule:** controllers stay thin (parse request, call service, send response). Business rules (duplicate-apply check, status transitions, score calculation) live in `services/`.

---

## 2. Folder / file tree (how everything connects)

```
hiresphere/
├── README.md                    # public docs (keep updated every feature)
├── CLAUDE.md                    # AI context memory (conventions, commands, status)
├── docs/
│   ├── BLUEPRINT.md             # this file
│   ├── API.md                   # endpoint reference (grow as you build)
│   ├── DB_SCHEMA.md             # ER diagram + schema decisions
│   └── CHANGELOG.md             # one line per merged feature
│
├── server/
│   ├── package.json
│   ├── .env.example             # PORT, MONGO_URI, JWT_SECRET, JWT_EXPIRES, CLOUD_*, CLIENT_URL, SMTP_*
│   ├── server.js                # boots DB + HTTP server (+ socket.io later)
│   └── src/
│       ├── app.js               # express app: cors, helmet, json, routes, errorHandler
│       ├── config/
│       │   ├── db.js            # mongoose.connect
│       │   ├── cloudinary.js    # storage client
│       │   └── env.js           # validated env vars
│       ├── models/              # Mongoose schemas
│       │   ├── User.js
│       │   ├── Company.js
│       │   ├── Job.js
│       │   ├── CandidateProfile.js
│       │   ├── Application.js   # unique index {jobId, candidateId}; statusHistory[]
│       │   ├── Interview.js
│       │   ├── InterviewFeedback.js
│       │   ├── SavedJob.js      # unique index {userId, jobId}
│       │   ├── Notification.js
│       │   └── ActivityLog.js
│       ├── routes/              # one file per module, mounted under /api
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── candidate.routes.js
│       │   ├── company.routes.js
│       │   ├── job.routes.js
│       │   ├── application.routes.js
│       │   ├── interview.routes.js
│       │   ├── feedback.routes.js
│       │   ├── notification.routes.js
│       │   ├── savedJob.routes.js
│       │   └── admin.routes.js
│       ├── controllers/         # same names as routes
│       ├── services/            # business logic
│       │   ├── auth.service.js
│       │   ├── application.service.js   # duplicate/deadline/closed checks, status transitions
│       │   ├── interview.service.js     # conflict detection, reschedule/cancel
│       │   ├── scorecard.service.js     # weighted total /100
│       │   ├── notification.service.js  # create + (optional) emit via socket/email
│       │   ├── analytics.service.js     # aggregation pipelines
│       │   └── profileCompletion.service.js
│       ├── middleware/
│       │   ├── authenticate.js  # verify JWT, attach req.user
│       │   ├── authorize.js     # authorize('admin','recruiter')
│       │   ├── validate.js      # schema validation wrapper
│       │   ├── upload.js        # multer: PDF only, ≤ 5 MB
│       │   ├── rateLimiter.js
│       │   └── errorHandler.js  # central error → {success:false,message,errors}
│       ├── validators/          # Joi/Zod schemas per module
│       ├── utils/
│       │   ├── ApiError.js
│       │   ├── apiResponse.js
│       │   ├── asyncHandler.js
│       │   ├── sendEmail.js
│       │   └── constants.js     # ROLES, APPLICATION_STATUS, TRANSITIONS
│       └── jobs/                # cron: auto-close expired jobs, interview reminders
│
├── client/
│   ├── package.json
│   ├── .env.example             # VITE_API_URL
│   ├── index.html
│   └── src/
│       ├── main.jsx             # Provider + RouterProvider
│       ├── App.jsx
│       ├── api/
│       │   ├── axios.js         # baseURL, JWT interceptor, 401 handler
│       │   └── *.api.js         # authApi, jobApi, applicationApi...
│       ├── app/store.js         # Redux store
│       ├── features/            # Redux Toolkit slices (+ thunks / RTK Query)
│       │   ├── auth/authSlice.js
│       │   ├── jobs/jobsSlice.js
│       │   ├── applications/applicationsSlice.js
│       │   ├── notifications/notificationsSlice.js
│       │   └── ui/uiSlice.js
│       ├── routes/
│       │   ├── AppRoutes.jsx
│       │   ├── ProtectedRoute.jsx   # auth + role guard
│       │   └── PublicRoute.jsx
│       ├── layouts/
│       │   ├── PublicLayout.jsx
│       │   ├── CandidateLayout.jsx
│       │   ├── RecruiterLayout.jsx
│       │   └── AdminLayout.jsx
│       ├── pages/
│       │   ├── public/      (Home, Jobs, JobDetails, Login, Register, ForgotPassword, ResetPassword)
│       │   ├── candidate/   (Dashboard, Profile, Resume, SavedJobs, MyApplications, Interviews, Notifications)
│       │   ├── recruiter/   (Dashboard, Company, PostJob, MyJobs, Applicants, CandidateView, Interviews, Evaluate)
│       │   └── admin/       (Analytics, Users, Companies, JobModeration, Reports, ActivityLogs)
│       ├── components/
│       │   ├── common/      (Button, Input, Modal, Table, Pagination, Loader, ErrorState, EmptyState, StatusBadge)
│       │   ├── jobs/        (JobCard, JobFilters, SearchBar)
│       │   ├── applications/(ApplicationTimeline, StatusDropdown)
│       │   ├── interviews/  (ScheduleModal, Calendar, Scorecard)
│       │   └── charts/      (StatCard, FunnelChart, TrendChart)
│       ├── hooks/           (useAuth, useDebounce, usePagination, useFetch)
│       └── utils/           (formatDate, validators, constants)
│
└── postman/HireSphere.postman_collection.json
```

### How the pieces talk to each other

| Flow | Path through the code |
|---|---|
| Login | `Login.jsx` → `authSlice` thunk → `api/auth.api.js` → `POST /api/auth/login` → `auth.service` → `User` → JWT → stored in Redux (+ localStorage) → axios interceptor attaches it |
| Apply to job | `JobDetails.jsx` → `applicationsSlice.apply` → `POST /api/applications` → `authenticate` → `authorize('candidate')` → `application.service` (job open? deadline? duplicate?) → `Application.create` → `notification.service` (notify recruiter) → `ActivityLog` |
| Change status | `Applicants.jsx` → `PATCH /api/applications/:id/status` → ownership check (job→company→recruiter) → validate allowed transition → push to `statusHistory` → notify candidate |
| Schedule interview | `ScheduleModal` → `POST /api/interviews` → conflict check → set application status `Interview Scheduled` → notify candidate |
| Feedback | `Scorecard` → `POST /api/feedback` → `scorecard.service` computes total/100 → stored → visible to recruiters only (candidate sees summary if enabled) |

---

## 3. Data model

```
User 1───1 CandidateProfile
User 1───1 Company (recruiter owner)        Company 1───* Job
Job  1───* Application *───1 User(candidate)  [unique: jobId+candidateId]
Application 1───* Interview (rounds)         Interview 1───* InterviewFeedback
User 1───* Notification     User 1───* SavedJob *───1 Job     User 1───* ActivityLog
```

**Key decisions**
- `Application.statusHistory: [{status, changedBy, note, at}]` → timeline UI for free.
- Unique compound index `{jobId, candidateId}` prevents duplicates at DB level (not just in code).
- `Job` text index on `title, description, requiredSkills`; indexes on `status, location, jobType, createdAt`.
- Denormalised `Job.applicantCount` updated with `$inc` (or compute with aggregation if you prefer purity).
- Use a Mongo **transaction** (Atlas supports it) when: applying (create application + `$inc` count), scheduling (create interview + update status).
- Soft delete (`isDeleted`) for jobs/users so history and reports stay intact.

**Status pipeline (enforce in `constants.js`)**
```
Applied → Under Review → Shortlisted → Interview Scheduled → Selected
   └──────────────┴────────────┴──────────────┴──────────→ Rejected
```

**Scorecard (total 100):** Technical 30 · Problem Solving 25 · Communication 20 · Practical 15 · Confidence & Approach 10.

---

## 4. API surface

Starting list from the brief, plus what you'll realistically need (✚ = added):

| Module | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, ✚ `POST /auth/forgot-password`, ✚ `POST /auth/reset-password/:token`, ✚ `PATCH /auth/change-password` |
| Users | ✚ `PATCH /users/me`, ✚ `PATCH /users/:id/status` (admin) |
| Candidate | ✚ `GET/PUT /candidates/me`, ✚ `POST /candidates/me/resume`, ✚ `POST /candidates/me/avatar` |
| Companies | `POST /companies`, `GET /companies/:id`, ✚ `PUT /companies/:id`, ✚ `PATCH /companies/:id/verify` (admin) |
| Jobs | `POST /jobs`, `GET /jobs` (search/filter/sort/paginate), `GET /jobs/:id`, `PUT /jobs/:id`, `DELETE /jobs/:id`, ✚ `PATCH /jobs/:id/close` |
| Saved jobs | ✚ `POST /saved-jobs/:jobId`, ✚ `DELETE /saved-jobs/:jobId`, ✚ `GET /saved-jobs` |
| Applications | `POST /applications`, `GET /applications/my`, `GET /applications/job/:jobId`, `PATCH /applications/:id/status`, ✚ `POST /applications/:id/notes`, ✚ `GET /applications/:id` |
| Interviews | `POST /interviews`, `GET /interviews/my`, ✚ `PATCH /interviews/:id` (reschedule), ✚ `PATCH /interviews/:id/cancel` |
| Feedback | `POST /feedback`, ✚ `GET /feedback/application/:applicationId` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, ✚ `PATCH /notifications/read-all` |
| Analytics | ✚ `GET /analytics/recruiter`, ✚ `GET /analytics/admin` |
| Admin | ✚ `GET /admin/users`, ✚ `GET /admin/reports`, ✚ `GET /admin/activity-logs`, ✚ `PATCH /admin/jobs/:id/moderate` |

**Response envelope:** `{ success, message, data, meta? }` · errors: `{ success:false, message, errors:[{field,msg}] }`

**Job search query:** `GET /jobs?q=react&location=Chandigarh&jobType=full-time&minSalary=300000&experience=2&company=<id>&sort=-createdAt&page=1&limit=10`

---

## 5. Security checklist
- bcrypt (cost ≥ 10), JWT with expiry, `helmet`, `cors` locked to `CLIENT_URL`, `express-rate-limit` on auth routes, `express-mongo-sanitize`.
- Never trust `role` from request body on register (candidate/recruiter only; admin seeded).
- Ownership checks: recruiter can only touch jobs/applications of **their** company; candidate only their own data.
- Upload validation: MIME + extension + size, random filenames, private/signed URLs for resumes.
- Password reset: hashed token + 15-min expiry, single-use.
- Don't log secrets; `.env` in `.gitignore`.

---

## 6. Build roadmap (phases)

| Phase | Goal | Done when |
|---|---|---|
| 0 | Setup: repos, ESLint/Prettier, env, Mongo Atlas, folder skeleton | `GET /api/health` works; React shows Home |
| 1 | Auth + RBAC + protected routes + forgot/reset | 3 roles can log in and land on their dashboards |
| 2 | Candidate profile + resume upload + completion % | Profile persisted; PDF validation works |
| 3 | Company + Job CRUD + admin company approval | Recruiter posts job; unverified company blocked |
| 4 | Job search/filter/pagination + saved jobs | Combined filters + clear-filter work |
| 5 | Applications + status pipeline + history | No duplicates; closed/expired rejected |
| 6 | Recruiter dashboard + aggregations + notes | Funnel + stats cards from real data |
| 7 | Interviews + notifications | Schedule/reschedule/cancel; unread badge |
| 8 | Evaluation scorecards + final decision | Multi-round feedback totals /100 |
| 9 | Admin panel: moderation, reports, logs | Suspend user, remove job, analytics |
| 10 | Testing, polish, deploy, README final, demo data | Live URLs + Postman collection |

Commit style: `feat(auth): add password reset`. One branch per phase, PR into `main`.

---

## 7. What else you can add (beyond the brief)

**High value, low effort**
- Email notifications (Nodemailer / Resend) for status changes and interview invites.
- Resume text extraction (`pdf-parse`) → skill-match **score** between resume and job requirements.
- Kanban board (drag-and-drop) for the pipeline – great demo moment.
- Dark mode, skeleton loaders, toast notifications.
- Seed script with realistic demo data (`npm run seed`).

**Medium effort**
- Real-time notifications with Socket.io.
- Interview calendar view (FullCalendar) + `.ics` export / Google Calendar link.
- Job recommendations for candidates (skill overlap ranking).
- Report job / report user flow feeding the admin queue.
- Bulk actions (shortlist/reject many applicants), CSV export of applicants.
- Audit trail UI from `ActivityLogs`.

**Stretch / portfolio boosters**
- AI assist: job description generator, resume summary, interview question suggestions (via Claude API).
- Saved searches + job alerts.
- Team hiring: multiple recruiters per company with sub-roles (hiring manager, interviewer).
- Offer letter generation (PDF) on "Selected".
- Docker + `docker-compose` for local dev, GitHub Actions CI (lint + tests), Swagger/OpenAPI docs.
- Tests: Jest + Supertest (API), Vitest + React Testing Library (UI).

---

## 8. Suggested tech additions to the given stack
Vite (React), Axios, `react-hook-form` + Zod, `express-validator` or Joi, `recharts`, `react-hot-toast`, `date-fns`, `node-cron`, `winston`/`morgan` logging.
