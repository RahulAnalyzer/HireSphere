# HireSphere API reference

Base URL `/api` · Auth: `Authorization: Bearer <jwt>` · JSON envelope `{ success, message, data, meta? }`
Errors: `{ success:false, message, errors:[{field,msg}] }` (400 validation, 401 auth, 403 role/ownership, 404, 409 duplicate).
Lists accept `page` and `limit`; `meta` returns `{ page, limit, total, pages }`.

| Module | Method & path | Role | Notes |
|---|---|---|---|
| Auth | POST `/auth/register` | public | role: candidate \| recruiter |
| | POST `/auth/login` | public | |
| | GET `/auth/me` | any | |
| | POST `/auth/forgot-password` | public | dev mode returns `devResetUrl` |
| | POST `/auth/reset-password/:token` | public | token valid 15 min, single use |
| | PATCH `/auth/change-password` | any | |
| Users | PATCH `/users/me` | any | update name |
| | GET `/users/recruiters?q=` | recruiter | interviewer picker |
| Candidate | GET/PUT `/candidates/me` | candidate | profile + completion % |
| | POST `/candidates/me/resume` | candidate | multipart `resume`, PDF ≤ 5 MB |
| | POST `/candidates/me/avatar` | candidate | multipart `avatar`, image ≤ 2 MB |
| | GET `/candidates/:userId` | recruiter, admin | recruiter only if candidate applied to their job |
| Companies | POST `/companies` | recruiter | one per recruiter, starts `pending` |
| | GET `/companies/me` · GET `/companies/:id` | recruiter · public | |
| | PUT `/companies/:id` · POST `/companies/:id/logo` | owner | |
| | PATCH `/companies/:id/verify` | admin | approved \| rejected |
| Jobs | GET `/jobs` | public | `q, location, jobType, minSalary, experience, company, skills, sort(newest\|oldest\|salary\|deadline)` |
| | GET `/jobs/:id` | public | |
| | GET `/jobs/mine/list` | recruiter | |
| | POST `/jobs` | recruiter | company must be approved (configurable) |
| | PUT `/jobs/:id` · PATCH `/jobs/:id/close` · DELETE `/jobs/:id` | owner | delete = soft delete |
| Saved jobs | GET `/saved-jobs` · GET `/saved-jobs/ids` · POST/DELETE `/saved-jobs/:jobId` | candidate | |
| Applications | POST `/applications` | candidate | multipart: `jobId`, optional `resume`, `coverLetter` |
| | GET `/applications/my` | candidate | filters: `status`, `jobId` |
| | GET `/applications/job/:jobId` | recruiter (owner), admin | filters: `status, skills, minExp` |
| | GET `/applications/:id` | candidate (own), recruiter (owner), admin | notes hidden from candidate |
| | PATCH `/applications/:id/status` | recruiter (owner) | validated against allowed transitions |
| | GET/POST `/applications/:id/notes` | recruiter (owner) | internal notes |
| Interviews | POST `/interviews` | recruiter | conflict check; moves application to *Interview Scheduled* |
| | GET `/interviews/my?scope=upcoming\|past` | candidate, recruiter | |
| | PATCH `/interviews/:id` · PATCH `/interviews/:id/cancel` | scheduler | reschedule / cancel |
| Feedback | POST `/feedback` | interviewer | total /100 computed server-side |
| | GET `/feedback/application/:applicationId` | recruiter (owner) | history + round averages |
| Notifications | GET `/notifications` · PATCH `/notifications/read-all` · PATCH `/notifications/:id/read` | any | `meta.unread` |
| Reports | POST `/reports` | any | report a job or user |
| Analytics | GET `/analytics/recruiter` · GET `/analytics/admin` | recruiter · admin | aggregation pipelines |
| Admin | GET `/admin/users` · PATCH `/admin/users/:id/status` | admin | suspend / deactivate |
| | GET `/admin/companies` · GET `/admin/jobs` · PATCH `/admin/jobs/:id/moderate` | admin | |
| | GET `/admin/reports` · PATCH `/admin/reports/:id` · GET `/admin/activity-logs` | admin | |

## Advanced features

| Method & path | Role | Notes |
|---|---|---|
| POST `/candidates/me/resume/parse` | candidate | multipart `resume` (PDF). Returns `{ extracted, warnings }`. Saves nothing. |
| GET `/jobs/:id/match` | candidate | `{ percent, matched, missing, note }` from the caller's profile skills |
| GET `/applications/job/:jobId` | recruiter | each item also has `match` and `profile` |
| GET `/analytics/recruiter?jobId=` | recruiter | `funnel`, `perJob`, `byStatus`, `selectionRate`, `rejectionRate`, `avgDaysToHire`, `trend` |
| GET `/calendar/status` | recruiter | `{ configured, connected }` |
| GET `/calendar/google/connect` | recruiter | returns `{ url }` for Google consent |
| GET `/calendar/google/callback` | public | Google redirects here, then back to the client |
| DELETE `/calendar/google` | recruiter | disconnect |
| POST `/interviews` | recruiter | accepts `addToCalendar: true`; response includes `calendar: { status }` |
| GET `/interviews/:id/ics` | candidate, recruiter | downloads an `.ics` file |
| POST `/offers` | recruiter | requires application status *Selected*; creates a draft |
| PUT `/offers/:id` | recruiter | drafts only |
| PATCH `/offers/:id/issue` / `/withdraw` | recruiter | notifies the candidate |
| GET `/offers/application/:applicationId` | recruiter | offer or `null` |
| GET `/offers/my` | candidate | issued, accepted and declined offers |
| PATCH `/offers/:id/respond` | candidate | `{ decision: accepted \| declined }` |
| GET `/offers/:id/pdf` | recruiter (any state), candidate (once issued) | PDF download |

Socket.IO: connect to the API origin with `auth: { token }`; the server emits `notification` (the saved Notification document).
