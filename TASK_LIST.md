# Portfolio Task List

- [x] Push YE favicon, skill-action improvement, and confirmed admin/mobile/Reply-To results to main: ad88733 (December 13, 2026).
- [ ] Verify Vercel rollout for ad88733, check the live favicon, and confirm skill visibility/delete behavior while signed in.

- [x] Change the existing admin login email to `yemyatmin192@gmail.com` at the owner's request; preserve password hash, role, and portfolio content.
- [x] Implement email-based Forgot password and single-use, 15-minute reset links, password confirmation, and session invalidation without a schema migration.
- [x] Deploy password recovery: `39f156a` pushed to `main`, Vercel recovery UI verified, and Render reported Deploy succeeded / Live. Owner confirmed production recovery testing completed.
- [x] Verify production API protection: `/api/admin/me` and `/api/admin/content` return HTTP 401 with both missing and invalid tokens; `/health` returns HTTP 200. Rechecked after the owner's recovery test.
- [x] Recheck production deep links: `/architecture` renders the system map and `/case-study/0` renders Ah Nyar House when opened directly.
- [x] Recheck production Resume button: browser downloaded `ye-myat-min-resume.pdf` successfully.
- [x] Fix the LinkedIn URL found during launch checks: normalize missing HTTPS prefixes in the public profile mapping, covering contact, footer, and generated resume data. Frontend build passed; local browser verified both contact/footer destinations resolve to `https://www.linkedin.com/in/ye-myat-min-5904b91ba`.
- [x] Push/deploy the social-link normalization fix: `b236a07` confirmed on remote `main`, Vercel reported deployment completed, and both live contact/footer LinkedIn links resolve to `https://www.linkedin.com/in/ye-myat-min-5904b91ba`.

- [x] Add a navbar-name shortcut: five clicks with no more than 800ms between clicks open `/admin`; normal clicks still navigate home.

- [x] Add contact email notification support after database storage, with sender Reply-To and failure isolation.
- [x] Configure the three Resend email variables in Render; variable presence verified in the dashboard. Initial sender: `onboarding@resend.dev`, recipient: `yemyatmin192@gmail.com` (Resend account email restriction applies).
- [x] Push security, contact email, validation, and navbar shortcut changes to GitHub `main`: `042a54c`. Frontend/backend builds and all six backend tests passed.
- [x] Independently verify Render deployments: `042a54c` was live before the recovery rollout; `39f156a` subsequently deployed successfully.
- [x] Verify contact email delivery: owner confirmed the email was tested successfully.
- [x] Confirm Gmail Reply-To: owner verified Reply addresses the visitor rather than onboarding@resend.dev (December 13, 2026). Earlier saved messages are not emailed retroactively.
- [ ] Replace the Resend test sender with a verified-domain sender for production use.

## Handoff — December 12, 2026

- Hosting: Vercel serves the frontend, Render runs the Express API, and Supabase stores data and files. Email environment variables belong in Render, not Vercel.
- Source checkpoint: `ad88733` is confirmed on remote `main` with the YE favicon and skill-action improvement. Frontend build passed; Vercel deployment was pending at the latest check. Backend remains on the previously verified recovery release `39f156a`. No API keys or environment files were committed.
- Owner confirmed contact email delivery and production password recovery testing. Live protected read routes reject missing and invalid credentials. Owner subsequently confirmed admin logout and mobile review passed. Owner also confirmed Gmail Reply-To passes.
- Current follow-up: verify the deployed skill-action improvement after Vercel finishes, then add launch branding/metadata. Verified sender setup requires a domain owned by the portfolio owner.

- [x] Tie the loader completion to the real portfolio fetch: reach UI, show Ready, and fade out before opening the page.

- [x] Replace the morphing loader with the theme-aware Request Journey design and make light mode the default.
- [x] Synchronize loading-screen box brightness with the traveling circle's arrival, matching the approved animation preview.
- [x] Keep the requested circle animation visible in browsers reporting reduced motion and add `/loading-preview` for replay. Remove Play/Pause controls as requested; the loader runs automatically.

## Current status

The project foundation is in place.

- [x] React, TypeScript, Vite, Tailwind, and the portfolio UI are set up.
- [x] Public sections exist: navigation, hero, about, skills, projects, case study, experience, education, technology stack, contact, and footer.
- [x] Light/dark mode and motion effects are implemented.
- [x] Express API scaffolding, a portfolio route, service, and repository layers exist.
- [x] Prisma, a PostgreSQL schema, and initial migrations are present.
- [x] The intended final architecture is documented: frontend -> API -> Express -> Prisma -> PostgreSQL/Supabase.
- [x] Supabase environment variables are configured for the backend.
- [x] Mock portfolio data has been seeded into Supabase.
- [x] The backend repository reads published portfolio data through Prisma.
- [x] The backend compiles successfully after the Prisma integration.
- [x] The frontend fetches portfolio section data from the public API and includes loading/error states.
- [x] The frontend production build passes after API integration.
- [x] Approved personal content has replaced the public portfolio placeholders.
- [x] The frontend portfolio sections no longer use local `content.ts` data.
- [x] The contact form uses the backend endpoint to store messages; owner confirmed deployed email delivery testing succeeded.
- [x] An admin dashboard and JWT authentication are implemented for portfolio content management.

## Phase 1 — Populate the public portfolio

Do these one section at a time, then run the frontend build after each task.

- [x] **Hero:** replace name, headline, short introduction, availability, email, and primary call-to-action links; connect the generated resume download.
- [x] **About:** add your real biography, strengths, location, and professional focus.
- [x] **Skills and tech stack:** list only technologies you can confidently discuss; organize them by category.
- [x] **Projects:** replace the four project placeholders with real titles, summaries, technology tags, images, live links, repository links, and measurable outcomes.
- [x] **Case study:** select your strongest project and document problem, research, solution, architecture, delivery process, and results; open case studies on a separate page from project cards.
- [x] **Experience:** replace the three entries with real company, role, dates, location, achievements, and technology details.
- [x] **Education:** add degree, institution, dates, and key areas of study.
- [x] **Certifications:** add real certifications, issuing organizations, years, and credential links where available.
- [x] **Contact and footer:** replace email, LinkedIn, GitHub, website, location, footer name, and copyright name; remove all `#` social links.
- [x] **Resume:** generate a styled downloadable PDF resume from portfolio content and connect every resume/download button to it.

## Phase 2 — Quality-check the public site

- [x] Test navigation and every external/download link.
- [x] Check the layout at mobile, tablet, and desktop widths. Verified at 390px, 768px, and 1280px with no horizontal overflow.
- [x] Review content for spelling, concise achievement-focused writing, and consistent dates.
- [x] Add descriptive alt text for project images and verify keyboard navigation.
- [x] Run `npm run build` in `frontend` and fix any errors.

## Phase 3 — Activate backend and database

Start this only after Phase 1 content is approved and stable.

- [x] Configure Supabase and backend environment variables (`DATABASE_URL`, `DIRECT_URL`, `PORT`, `CORS_ORIGIN`).
- [x] Review the existing Prisma schema against the mock content model; add and migrate the separate `resumePhotoUrl` field.
- [x] Create and run a reusable mock-data seed script.
- [x] Replace the backend's temporary/local repository data with Prisma queries, preserving route -> service -> repository -> Prisma separation.
- [x] Replace mock database records with approved personal portfolio content after Phase 1 is complete.
- [x] Test public portfolio API responses independently (Postman: health, content, projects, skills, and experience all returned HTTP 200).
- [x] Replace frontend local content imports with API calls, including loading and error states.
- [x] Verify the running frontend can load Supabase-backed API content, then delete the retired local `content.ts`, `repository.ts`, and `service.ts` files.
- [x] Implement contact-message validation and a real API endpoint that stores messages.
- [x] Test the complete public flow: frontend -> API -> database.

## Phase 4 — Private content management

- [x] Define the required admin workflows and fields before building the dashboard.
- [x] Implement admin login with email/password and JWT-based protection.
- [x] Add protected API operations for profile, projects, skills, case studies, experience, education, certifications, resumes, and contact messages.
- [x] Build the private admin dashboard that consumes only the backend API.
- [x] Add media upload/storage through Supabase Storage; remove the legacy local upload files and static upload route.
- [x] Test authorization, validation, and CRUD workflows end to end.
- [x] Admin project form includes case study link field.
- [x] Admin education and certification forms support month-only date selection (dates normalized to first day of month).
- [x] Public portfolio education section is wired to database-backed values (replaces placeholders).
- [x] Location field removed from education display on public portfolio.
- [x] Profile admin inputs split Hero introduction from the detailed About biography.
- [x] Project and experience textareas preserve separate lines on the public portfolio.
- [x] Add per-project interactive architecture toggle, dashboard layer editor, database persistence, and public architecture rendering.

### Remaining work
- [x] Reset the existing admin password using the hashing script. Database readiness check confirms one admin with a hashed password; the owner confirmed local login works.
- [x] Finish production admin verification: owner confirmed production admin logout passes; recovery was previously owner-tested and live protected read routes reject missing/invalid credentials. Running server enforces JWT secret configuration at startup.
- [x] Add a location field to admin education form. Education location is already included in the institution information, so a separate field is not needed.
- [x] Replace the browser-native month picker with a custom styled month picker for consistent dark theme. Kept the existing month input because the current behavior is acceptable.
- [x] Replace placeholder public portfolio content with approved personal data for every section.
- [x] Add the final generated resume PDF and connect the resume buttons.
- [x] Final hosting, environment, and production deployment setup verified; future code changes will be redeployed from main.
- [x] Owner completed mobile review and reported everything works (December 13, 2026).
- [ ] Complete remaining accessibility and cross-browser launch checks.
- [x] Keep Skills and Tech Stack as one public technical-skills section: the `TechStack` component displays skill categories and technologies from the database.
- [x] Edit the project card and education section according to senior developer feedback.




## Phase 5 — Launch preparation

- [x] Choose hosting for frontend and backend: Vercel for the frontend, Render for the backend, and Supabase for database/storage.
- [x] Add GitHub Actions CI to build the frontend and backend on pushes and pull requests.
- [x] Deploy the frontend to Vercel.
- [x] Configure production environment variables and CORS.
- [x] Deploy the database, API, and frontend separately.
- [ ] Add a custom domain, metadata, social sharing image, favicon, and analytics if wanted.
- [x] Install the owner's favicon.io package in frontend/public: ICO, 16/32px browser PNGs, Apple touch icon, Android icons, and named web manifest; reference icons/manifest/theme color in frontend/index.html. Owner supplied a replacement favicon_io (2) package with white script YE on royal blue; all six browser/phone artwork files are copied from that package. Removed the temporary geometric Y SVG so browsers use the approved artwork. Build passed and all six production icon files match the approved replacement package. Pushed to main in ad88733; Vercel deployment/live icon verification pending.
- [x] Remove the redundant full-dashboard reload after skill visibility/delete succeeds; update only the affected skill in local state using the API result. Frontend build passed; pushed to main in ad88733. Vercel deployment and authenticated visibility/delete interaction verification remain pending.
- [ ] Perform a final cross-browser, mobile, accessibility, and link check.
- [ ] Verify the deployed contact form and admin authentication.

## Recommended next task

Admin logout and mobile review are owner-confirmed; protected read routes have passed live checks. Gmail Reply-To is owner-confirmed. Complete accessibility/cross-browser and launch metadata work. The social-link fix is deployed and verified. Deep links and resume download passed live checks. Contact email delivery and password recovery have been confirmed by the owner.

## Do it later
- [x] Match contact topic dropdown and options to the shared dark/light theme.
- [ ] analysis all animation and make sure to get good animation.
- [x] for the responsive layout, tablet, desktop, and mobile views have been reviewed; no horizontal overflow was found.
- [x] for education location, the institution field already contains the location, so a separate education location field is not needed.
- [x] to make ai chatbot. connect with free ai and data feeding to it and asking my information form it




- [x] Apply the approved reference-board themes: Geist typography, dark slate/cyan, pale-blue/royal-blue light mode, and shared controls. Update the design declarations.
