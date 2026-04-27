# Manual Testing Checklist

## Environment

- [ ] PostgreSQL database `p8_dashboard` is running.
- [ ] `backend/.env` contains a valid `DATABASE_URL`.
- [ ] Backend dependencies are installed.
- [ ] Frontend dependencies are installed.
- [ ] Prisma migrations are applied.
- [ ] Prisma client is generated.

## Backend Smoke Test

- [ ] `GET /health` returns `200`.
- [ ] Invalid JWT on a protected route returns `401`.
- [ ] USER token calling `/users` returns `403`.
- [ ] ADMIN token calling `/users` returns user data.

## Demo Flow

1. Register a USER account from the frontend.
2. Login from the frontend.
3. Create demo project from the top bar if no project exists.
4. Upload CSV files in this order:
   - `sample-data/requirements.csv`
   - `sample-data/test_cases.csv`
   - `sample-data/test_executions.csv`
   - `sample-data/bugs.csv`
   - `sample-data/code_coverage.csv`
5. Open Dashboard and verify real metrics/charts are populated.
6. Open AI Analysis and run analysis.
7. Verify risk areas and suggested test cases are shown.

## CSV Error Cases

- [ ] Upload a non-CSV file and verify `400`.
- [ ] Upload an empty CSV and verify a clear error.
- [ ] Upload CSV with wrong headers and verify `400`.
- [ ] Upload CSV with missing row fields and verify warnings are shown.

## Admin Flow

- [ ] Login as `admin@p8.local`.
- [ ] Open User Management.
- [ ] View user detail/activity.
- [ ] Delete a non-current user after confirmation.
- [ ] Confirm normal USER cannot see or open the admin page.

## Frontend Checks

- [ ] Browser console has no major runtime errors during demo flow.
- [ ] Loading states appear during API calls.
- [ ] API errors are shown in the UI.
- [ ] Layout is usable on a laptop viewport.
