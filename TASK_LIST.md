# Portfolio Task List

- [x] Add a navbar-name shortcut: five clicks with no more than 800ms between clicks open `/admin`; normal clicks still navigate home.

- [x] Add contact email notification support after database storage, with sender Reply-To and failure isolation.
- [ ] Activate Resend credentials and authorized sender on Render, deploy, and verify inbox delivery and Reply-To with a real submission.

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
- [x] The contact form uses the backend endpoint to store messages; deployed verification remains pending.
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
- [ ] Finish production admin security rollout: verify a strong production JWT secret, deploy the prepared authentication changes, and verify production login/logout and protected routes. Production authentication has not yet been verified after the password reset.
- [x] Add a location field to admin education form. Education location is already included in the institution information, so a separate field is not needed.
- [x] Replace the browser-native month picker with a custom styled month picker for consistent dark theme. Kept the existing month input because the current behavior is acceptable.
- [x] Replace placeholder public portfolio content with approved personal data for every section.
- [x] Add the final generated resume PDF and connect the resume buttons.
- [x] Final hosting, environment, and production deployment setup verified; future code changes will be redeployed from main.
- [ ] Final QA for accessibility, mobile layout, and links before launch.
- [x] Keep Skills and Tech Stack as one public technical-skills section: the `TechStack` component displays skill categories and technologies from the database.
- [x] Edit the project card and education section according to senior developer feedback.




## Phase 5 — Launch preparation

- [x] Choose hosting for frontend and backend: Vercel for the frontend, Render for the backend, and Supabase for database/storage.
- [x] Add GitHub Actions CI to build the frontend and backend on pushes and pull requests.
- [x] Deploy the frontend to Vercel.
- [x] Configure production environment variables and CORS.
- [x] Deploy the database, API, and frontend separately.
- [ ] Add a custom domain, metadata, social sharing image, favicon, and analytics if wanted.
- [ ] Perform a final cross-browser, mobile, accessibility, and link check.
- [ ] Verify the deployed contact form and admin authentication.

## Recommended next task

Finish the production authentication rollout and verify login first. Then check production deep links, contact submissions, resume download, and mobile/accessibility behavior after the latest theme changes.

## Do it later
- [x] Match contact topic dropdown and options to the shared dark/light theme.
- [ ] analysis all animation and make sure to get good animation.
- [x] for the responsive layout, tablet, desktop, and mobile views have been reviewed; no horizontal overflow was found.
- [x] for education location, the institution field already contains the location, so a separate education location field is not needed.
- [x] to make ai chatbot. connect with free ai and data feeding to it and asking my information form it




- [x] Apply the approved reference-board themes: Geist typography, dark slate/cyan, pale-blue/royal-blue light mode, and shared controls. Update the design declarations.
