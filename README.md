# HireSphere

A full-stack **Applicant Tracking System** built with the MERN stack. Companies post jobs, candidates apply, and recruiters manage applicants through shortlisting, interviews, evaluation and final selection. Admins moderate the platform.

> Status: first full implementation (phases 0-9) written; end-to-end verification, tests and deployment are next. See [Roadmap](#roadmap).

## Table of contents
1. [Features](#features)
2. [Tech stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project structure](#project-structure)
5. [Getting started](#getting-started)
6. [Environment variables](#environment-variables)
7. [API overview](#api-overview)
8. [Database design](#database-design)
9. [Roles & permissions](#roles--permissions)
10. [Testing](#testing)
11. [Deployment](#deployment)
12. [Roadmap](#roadmap)
13. [Screenshots](#screenshots)
14. [Contributing & license](#contributing--license)

## Features
**Candidate** – register/login, profile (education, skills, experience, projects, certifications), PDF resume upload, job search & filters, save jobs, apply, track status & feedback, interview calendar, notifications.

**Recruiter** – company profile, create/edit/close/delete jobs, view and filter applicants, shortlist/reject, internal notes, schedule/reschedule/cancel interviews, multi-round scorecards, hiring analytics.

**Admin** – manage users and companies, approve/reject companies, moderate jobs, handle reports, suspend accounts, platform analytics and activity logs.

**Platform** – JWT auth + bcrypt, role-based access control, forgot/reset password, server-side search/filter/pagination, duplicate-application prevention, status history, notifications.

## Advanced features
| Feature | How it works |
|---|---|
| Resume parsing | Candidate uploads a PDF on the profile page ("Autofill from a PDF resume"). The server reads the text (`pdf-parse`) and *suggests* phone, skills, experience and links. Nothing is saved: the user edits/unticks values in a review window, they are copied into the profile form, and only **Save profile** stores them. Heuristic parser, so scanned/image PDFs and unusual layouts will give poor results (swap in an external parser API in `resumeParser.service.js` if needed). |
| Job matching | Match % = share of a job's required skills found in the candidate's profile skills (with simple aliases such as `nodejs` = `Node.js`). Candidates see matched and missing skills on the job page; recruiters see the same in the applicants table. The UI states that it is a guide, not a hiring decision. |
| Real-time notifications | Socket.IO on the same port as the API. Connections are authenticated with the JWT and joined to a private room per user. Every `notify()` call (status change, interview scheduled/rescheduled/cancelled, offer issued...) is saved **and** pushed live; the bell and a toast update instantly. A 2-minute poll remains as a fallback. |
| Recruitment analytics | MongoDB aggregation pipelines: applications per job, stage-wise counts, hiring funnel (everyone who *ever reached* each stage, from `statusHistory`), selection and rejection rates, average days to hire, 30-day trend. Recruiter > Analytics, filterable by job. |
| Calendar integration | Google Calendar via OAuth (recruiter opts in, can disconnect any time). When scheduling, the recruiter chooses whether to add the event; the candidate gets a Google invite. Reschedule/cancel update the event. Refresh tokens are stored AES-256-GCM encrypted. Everyone can also download an `.ics` file (works with any calendar, no setup). |
| Offer letters | For candidates marked *Selected*, the recruiter enters and reviews the offer (designation, compensation, joining date, location, benefits, expiry), saves a draft (PDF preview is watermarked DRAFT), then issues it. The candidate downloads the PDF and accepts or declines. The PDF is generated only from the saved, approved fields. |

## Tech stack
| Layer | Technology |
|---|---|
| Frontend | React, React Router, Redux Toolkit, Axios, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, bcryptjs |
| Uploads | Multer (local disk in dev; cloud storage for production) |
| Real-time | Socket.IO |
| Documents | pdf-parse (resume reading), PDFKit (offer letters) |
| Validation | Zod |
| Testing | Postman collection (Jest/Supertest planned) |
| DevOps | Git/GitHub, Vercel, Render, MongoDB Atlas |

## Architecture
```
React SPA ──HTTPS/JSON──▶ Express API ──▶ MongoDB Atlas
                              └────────▶ Cloud storage (resumes, logos)
```
Backend flow: `route → authenticate → authorize → validate → controller → service → model → errorHandler`.
Detailed design: [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md).

## Project structure
```
hiresphere/
├── client/   # React app (pages, components, features, api, routes, layouts)
├── server/   # Express API (models, routes, controllers, services, middleware)
├── docs/     # BLUEPRINT, API, DB_SCHEMA, CHANGELOG
├── postman/  # API collection
├── CLAUDE.md # AI/dev context
└── README.md
```
Full tree: see [`docs/BLUEPRINT.md`](docs/BLUEPRINT.md#2-folder--file-tree-how-everything-connects).

## Getting started
**Prerequisites:** Node 18+, MongoDB Atlas URI (or local MongoDB), Cloudinary account (optional until Phase 2).

```bash
git clone <repo-url> hiresphere && cd hiresphere

# backend
cd server
cp .env.example .env     # fill values
npm install
npm run seed             # demo data (wipes the DB, dev only)
npm run dev              # http://localhost:5000

# frontend (new terminal)
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

## Environment variables
**server/.env**
| Variable | Description |
|---|---|
| `PORT` | API port (5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `CLIENT_URL` | Allowed CORS origin |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (optional locally; falls back to `uploads/`) |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret (resume links are public, unguessable URLs rather than signed URLs) |
| `SMTP_*` | Email settings (reset password, notifications) |

| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` | Optional, for Google Calendar (see below) |
| `REQUIRE_COMPANY_APPROVAL` | `true` = recruiters can post jobs only after admin approval |

**client/.env** – `VITE_API_URL=http://localhost:5000/api`

### Enabling Google Calendar (optional)
1. In Google Cloud Console create a project and enable the **Google Calendar API**.
2. Configure the OAuth consent screen (add your Google account as a test user while in testing mode).
3. Create **OAuth client ID > Web application**. Add the authorized redirect URI `http://localhost:5000/api/calendar/google/callback`.
4. Put the client id and secret in `server/.env`, restart the server.
5. Log in as a recruiter > Interviews > **Connect Google Calendar**.
Without these keys the app works normally and interviews can still be exported as `.ics`.

### Demo accounts (after `npm run seed`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@hiresphere.dev | Admin@1234 |
| Recruiter (company approved) | recruiter@hiresphere.dev | Pass@1234 |
| Recruiter (company pending) | recruiter2@hiresphere.dev | Pass@1234 |
| Candidate | candidate@hiresphere.dev | Pass@1234 |

Candidates must upload a PDF resume (profile page) before applying, unless they attach one during apply.

## API overview
Base URL: `/api`. Auth header: `Authorization: Bearer <token>`.

| Module | Key endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Jobs | `POST/GET /jobs`, `GET/PUT/DELETE /jobs/:id` |
| Applications | `POST /applications`, `GET /applications/my`, `GET /applications/job/:jobId`, `PATCH /applications/:id/status` |
| Companies | `POST /companies`, `GET /companies/:id` |
| Interviews | `POST /interviews`, `GET /interviews/my` |
| Feedback | `POST /feedback` |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read` (+ live `notification` event over Socket.IO) |
| Advanced | `POST /candidates/me/resume/parse`, `GET /jobs/:id/match`, `GET /analytics/recruiter`, `/calendar/*`, `/offers/*` |

Full reference: [`docs/API.md`](docs/API.md) · Postman: [`postman/`](postman/).

## Database design
Collections: Users, Companies, Jobs, CandidateProfiles, Applications, Interviews, InterviewFeedback, SavedJobs, Notifications, ActivityLogs.
Highlights: unique index `{jobId, candidateId}` on Applications, text index on Jobs, `statusHistory` on Applications. See [`docs/DB_SCHEMA.md`](docs/DB_SCHEMA.md).

## Roles & permissions
| Action | Candidate | Recruiter | Admin |
|---|:--:|:--:|:--:|
| Browse/search jobs | ✅ | ✅ | ✅ |
| Apply / save jobs | ✅ | – | – |
| Manage own jobs & company | – | ✅ | – |
| Change application status | – | ✅ (own jobs) | – |
| Schedule interviews / feedback | – | ✅ | – |
| Approve companies, moderate jobs, suspend users | – | – | ✅ |

## Testing
- API: import `postman/HireSphere.postman_collection.json` (run the Login requests first; they save tokens; includes failure cases such as weak password, wrong password, wrong role).
- Automated tests (Jest + Supertest, Vitest) are planned for Phase 10.

## Deployment
- **Client:** Vercel (set `VITE_API_URL`)
- **Server:** Render (set all server env vars)
- **DB:** MongoDB Atlas (whitelist Render IPs)

## Roadmap
- [x] 0 Setup · [x] 1 Auth/RBAC · [x] 2 Candidate profile · [x] 3 Company & jobs · [x] 4 Search & saved jobs
- [x] 5 Applications · [x] 6 Recruiter dashboard · [x] 7 Interviews & notifications · [x] 8 Evaluation · [x] 9 Admin
- [ ] 10 End-to-end verification, automated tests, cloud file storage, deployment

Done beyond the brief's core: resume parsing, job matching, Socket.IO notifications, funnel analytics, Google Calendar, offer letters.
Planned extras: email notifications, Kanban pipeline, AI job-description assistant, OCR for scanned resumes.

## Known limitations
- Not yet run against a live database in this first pass, so expect small fixes.
- Uploaded files are stored on local disk; use cloud storage + signed URLs in production.
- Email delivery is a stub that logs to the console (calendar invites come from Google, not from HireSphere).
- Resume parsing is heuristic and needs the user's review; scanned PDFs need OCR, which is not included.
- Socket.IO needs a host that keeps a long-running server (Render works; serverless functions do not).
- Applying is not wrapped in a DB transaction yet.

## Live Server Link
https://hire-ten-red.vercel.app/

## Contributing & license
Branch per feature, conventional commits (`feat(jobs): add filters`), PR into `main`. License: MIT (update as needed).
