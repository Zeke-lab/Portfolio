Personal Portfolio Website

This is the portfolio website of Ye Myat Min.

## Production hosting

- Frontend (Vercel): https://yemyatmin.vercel.app
- Admin login: https://yemyatmin.vercel.app/admin (also accessible by five quick clicks on the navbar name).
- Backend (Render): https://portfolio-api-idjj.onrender.com
- Database and media storage: Supabase.

Contact messages are saved to Supabase, then an email notification is attempted through Resend. Configure `RESEND_API_KEY`, `CONTACT_EMAIL_FROM`, and `CONTACT_EMAIL_TO` on the Render backend only. See `backend/README.md` for setup and delivery limitations.

Pushing to `main` updates the source repository; verify Vercel and Render separately deploy the intended commit. If Render does not auto-deploy, use **Manual Deploy → Deploy latest commit**. A successful contact form confirms database storage, not inbox delivery. See `TASK_LIST.md` for the latest verification status and next steps.

## Running the project locally

Use npm in the backend and frontend folders separately.

### Backend

```bash
cd backend
npm install
npm run dev
```

The backend API runs on:
- http://localhost:4000
- health check: http://localhost:4000/health

To apply the database migration:

```bash
cd backend
npm run db:migrate
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on:
- public portfolio: http://localhost:5173
- admin dashboard: http://localhost:5173/admin
- admin dashboard shortcut: http://localhost:5173/?admin=1

If you are using a custom host alias such as `admin.localhost`, that must be configured manually in your machine hosts file and Vite host settings. It is not required for the default app setup.

### Production build

```bash
cd frontend
npm run build
```
