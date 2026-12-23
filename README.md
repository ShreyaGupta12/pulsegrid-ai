# PulseGrid AI

PulseGrid AI is a district healthcare operations dashboard for viewing recorded facility, inventory, bed-capacity, attendance, and patient-visit data. It combines a React/TypeScript frontend with a FastAPI, SQLAlchemy, Alembic, and PostgreSQL backend. The optional operations copilot uses database-derived aggregate context; Gemini is not required to run the application.

## Current functionality

- PostgreSQL-backed dashboard KPIs, seven-day visit totals, facility summaries, and stock alerts.
- Facility directory and occupied-bed updates with server-side capacity validation.
- Inventory status and expiry views, auditable receipts/issues, and low-stock flags.
- Same-district stock redistribution requests with administrator approval/rejection. Approval rechecks stock, expiry, medicine, facility, and capacity constraints.
- Doctor attendance recording and history.
- Patient visit analytics using aggregated counts; the analytics page does not display individual patient records.
- Optional Gemini summaries for the operations copilot, with a deterministic data-grounded fallback when Gemini is not configured or unavailable.
- Viewer/admin bearer-token access. Authentication fails closed if tokens are not configured.
- Synthetic demo data in `backend/scripts/seed_demo.py`; it refuses to seed when `ENVIRONMENT=production`.

## Requirements

- Docker Desktop with the Linux container engine available, or local Python 3.12+ and Node.js 20+.
- PostgreSQL 16 when running the database outside Docker.

## Docker Compose quick start

This Compose setup is for local development, not production deployment. From a
fresh checkout, create the environment file and edit it before starting:

```powershell
Copy-Item .env.example .env
notepad .env
```

Set a unique URL-safe `POSTGRES_PASSWORD` and use the same value in
`DATABASE_URL`. Set distinct random `VIEWER_API_TOKEN` and `ADMIN_API_TOKEN`
values of at least 32 characters. Generate a cryptographically random,
URL-safe value in PowerShell with:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
$rng.Dispose()
```

Run the command three times: once for the database password and once for each
token. Update both the PostgreSQL password and URL when changing the password.
Do not commit `.env`. Start PostgreSQL and the backend first:

```powershell
docker compose up --build -d postgres backend
docker compose ps
docker compose exec backend alembic upgrade head
docker compose exec backend python -m scripts.seed_demo
docker compose up --build -d frontend
```

PostgreSQL uses `pg_isready`; the backend health endpoint checks database
connectivity and token configuration. The frontend waits for a healthy backend.
Migrations and synthetic seeding are explicit steps; the backend does not
automatically alter the database schema. The named `postgres_data` volume
persists across `docker compose down` and ordinary container recreation.

Open the frontend at <http://localhost:5173>, the API at <http://localhost:8000>, and interactive API documentation at <http://localhost:8000/docs>. Paste either configured token into the **API access** control. Viewer tokens allow aggregate and operational reads; admin tokens also allow supported writes and access to individual patient-visit records.

To stop the services, run `docker compose down`. The PostgreSQL volume is retained. To intentionally remove local database data, use `docker compose down -v`.

## Local development without Docker

Start a PostgreSQL 16 database and create an empty database/user. In a PowerShell terminal:

```powershell
Set-Location backend
Copy-Item .env.example .env
notepad .env
```

Edit `backend/.env` with a database URL that uses `localhost`, plus distinct viewer/admin tokens. Then:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m scripts.seed_demo
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Generate the tokens with the command above, put both values in
`backend/.env`, and ensure the PostgreSQL database/user named in
`DATABASE_URL` already exists. Run migrations and seed from the `backend`
directory as shown; the seeder retains existing records and refuses
`ENVIRONMENT=production`.

In a second terminal:

```powershell
Set-Location frontend
npm.cmd install
npm.cmd run dev
```

The frontend uses the same-origin `/api/v1` path by default, so a deployed frontend can sit behind a reverse proxy that routes `/api` to the backend. Vite proxies `/api` to `http://localhost:8000` during local development; set `VITE_API_PROXY_TARGET` to use a different local backend, or set `VITE_API_BASE_URL` to an absolute API URL for a separately hosted backend.

## Public deployment preparation

The configured Firebase project was checked with the Firebase CLI: project
`pulsegrid-ai12` is active and has the existing default Hosting site
`https://pulsegrid-ai12.web.app`. `frontend/firebase.json` publishes only
`frontend/dist`, rewrites client-side routes to `index.html`, avoids caching
the HTML entry point, and gives hashed assets immutable caching.

The intended deployment is Firebase Hosting for the frontend, Cloud Run for
FastAPI, and managed PostgreSQL. Production Vite builds require an explicit
`VITE_API_BASE_URL`; it must be an HTTPS URL ending in `/api/v1`. A build
without it fails instead of shipping a localhost or same-origin API default.
Only the API URL belongs in this public frontend configuration. Never put
bearer tokens, database URLs/passwords, or Gemini credentials in a `VITE_*`
variable.

### Production security gate

Operational API routes require a bearer token. Viewer/admin role checks are
applied to operational reads, patient-record endpoints and write actions
require admin authorization, and `/api/v1/health` is intentionally public for
service health checks. Production CORS rejects wildcard, localhost, HTTP, and
non-origin values. API docs and OpenAPI are disabled when
`ENVIRONMENT=production`.

The current authentication is **two static bearer tokens**, not production
identity management: tokens do not expire, represent no individual user,
cannot be revoked independently without rotation, and do not provide
per-user audit attribution. Anyone given the admin token can exercise every
admin operation. Secret Manager protects tokens at rest and out of the image,
but does not fix these authorization limitations. Before storing or processing
real patient data, replace this mechanism with an identity provider/OIDC
integration, short-lived user tokens, least-privilege roles, audit logging,
abuse/rate limiting, and an incident/rotation plan. Do not distribute the
admin token to ordinary browser users. Cloud Run's public-invoker setting
allows the browser to reach the application; application bearer auth remains
required for operational routes.

Gemini is optional. The current agent sends aggregate dashboard context (such
as facility-level inventory alerts and seven-day visit counts), not
patient-level visit records, to the configured provider for summarization.
Keep Gemini disabled until data-governance and provider requirements have been
reviewed. Never add patient-level payloads to this workflow.

The backend image excludes local `.env` files. Migrations are an explicit
Cloud Run Job; no schema migration or demo seed runs during service startup.
The demo seed refuses `ENVIRONMENT=production`; never run it against the
production database.

### Safe local verification commands

These commands do not deploy or provision billable cloud resources. Run them
from a PowerShell terminal:

```powershell
$ProjectId = "pulsegrid-ai12"
firebase.cmd hosting:sites:list --project $ProjectId

Set-Location frontend
npm.cmd run lint
$env:VITE_API_BASE_URL = "https://api.example.invalid/api/v1"
npm.cmd run build
Remove-Item Env:VITE_API_BASE_URL
Set-Location ..

Set-Location backend
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m ruff check app\core\config.py app\main.py tests\test_production_config.py
.\.venv\Scripts\python.exe -m alembic upgrade head --sql
Set-Location ..

docker compose config --quiet
```

The placeholder API URL above is for a build-only check; do not deploy that
build. After Cloud Run is provisioned, rebuild with its verified HTTPS URL.

### Cloud deployment commands — require project access and billing approval

Do not run the following until the project owner has approved Google Cloud
billing, selected a region and Cloud SQL size/backup policy, configured
Secret Manager values, and accepted the static-token security limitation or
replaced it with an identity provider. Cloud SQL, Artifact Registry, Cloud
Build, Cloud Run, and Secret Manager can incur charges.

The commands below assume the existing Firebase project is also the Google
Cloud project. Confirm that in Google Cloud Console before enabling services.
Replace the region and database instance details with the approved values:

```powershell
$ProjectId = "pulsegrid-ai12"
$Region = "asia-south1"
$Repository = "pulsegrid"
$Service = "pulsegrid-api"
$MigrationJob = "pulsegrid-migrate"
$RuntimeServiceAccount = "pulsegrid-runtime@$ProjectId.iam.gserviceaccount.com"
$SqlInstance = "${ProjectId}:${Region}:pulsegrid-db"
$Image = "$Region-docker.pkg.dev/$ProjectId/$Repository/pulsegrid-api:release-1"
```

Enable required services and create an Artifact Registry repository. These are
cloud configuration changes and may enable billable services:

```powershell
gcloud auth login
gcloud config set project $ProjectId
gcloud services enable run.googleapis.com artifactregistry.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com sqladmin.googleapis.com --project $ProjectId
gcloud artifacts repositories create $Repository --repository-format=docker --location=$Region --project=$ProjectId
gcloud iam service-accounts create pulsegrid-runtime --display-name="PulseGrid Cloud Run runtime" --project=$ProjectId
gcloud projects add-iam-policy-binding $ProjectId --member="serviceAccount:$RuntimeServiceAccount" --role="roles/cloudsql.client"
```

Create a PostgreSQL 16 Cloud SQL instance/database and a least-privilege
application user through Google Cloud Console after reviewing the estimate.
For Cloud Run, store a SQLAlchemy URL in Secret Manager using the Cloud SQL
Unix socket form:

```text
postgresql+psycopg://DB_USER:URL_ENCODED_PASSWORD@/DATABASE?host=/cloudsql/PROJECT_ID:REGION:INSTANCE
```

Create Secret Manager secrets and versions for `pulsegrid-database-url`,
`pulsegrid-viewer-token`, and `pulsegrid-admin-token` (each token must be
random, distinct, and at least 32 characters). Do not put secret values in
shell history, command arguments, source files, or frontend build variables.
Grant the runtime service account access only to those secrets and the Cloud
SQL Client role. Create/rotate secrets through Secret Manager or an approved
secret-entry workflow.

After creating the three Secret Manager secrets above, grant access on each
secret individually:

```powershell
gcloud secrets add-iam-policy-binding pulsegrid-database-url --project $ProjectId --member="serviceAccount:$RuntimeServiceAccount" --role="roles/secretmanager.secretAccessor"
gcloud secrets add-iam-policy-binding pulsegrid-viewer-token --project $ProjectId --member="serviceAccount:$RuntimeServiceAccount" --role="roles/secretmanager.secretAccessor"
gcloud secrets add-iam-policy-binding pulsegrid-admin-token --project $ProjectId --member="serviceAccount:$RuntimeServiceAccount" --role="roles/secretmanager.secretAccessor"
```

Build and push the backend from its Docker context:

```powershell
Set-Location backend
gcloud builds submit --project $ProjectId --tag $Image
Set-Location ..
```

Run migrations as a one-off Cloud Run Job before sending traffic to the API.
The job uses the same image and database URL secret; it does not seed data:

```powershell
gcloud run jobs create $MigrationJob --project $ProjectId --region $Region --image $Image --service-account $RuntimeServiceAccount --execution-environment gen2 --set-cloudsql-instances $SqlInstance --set-env-vars ENVIRONMENT=production --set-secrets "DATABASE_URL=pulsegrid-database-url:latest" --command alembic --args upgrade,head --max-retries 0
gcloud run jobs execute $MigrationJob --project $ProjectId --region $Region --wait
```

Deploy the API only after the migration job succeeds. The CORS value is the
exact verified Firebase origin; add a custom domain only after it is
configured, and then list that exact HTTPS origin explicitly:

```powershell
gcloud run deploy $Service --project $ProjectId --region $Region --image $Image --service-account $RuntimeServiceAccount --execution-environment gen2 --port 8080 --add-cloudsql-instances $SqlInstance --set-env-vars "ENVIRONMENT=production,APP_DEBUG=false,CORS_ORIGINS=https://pulsegrid-ai12.web.app" --set-secrets "DATABASE_URL=pulsegrid-database-url:latest,VIEWER_API_TOKEN=pulsegrid-viewer-token:latest,ADMIN_API_TOKEN=pulsegrid-admin-token:latest" --allow-unauthenticated
$ApiUrl = gcloud run services describe $Service --project $ProjectId --region $Region --format="value(status.url)"
Invoke-RestMethod "$ApiUrl/api/v1/health"
```

`--allow-unauthenticated` exposes the Cloud Run service endpoint to the
internet; operational routes still require valid application bearer tokens.
Review the security gate above before using it. Do not add secrets to
`--set-env-vars`. If optional Gemini summaries are approved, create a
`pulsegrid-gemini-api-key` Secret Manager secret and append
`,GEMINI_API_KEY=pulsegrid-gemini-api-key:latest` to the existing
`--set-secrets` value in the deploy command.

After confirming the health response and authentication policy, build and
deploy the Firebase frontend using the actual Cloud Run URL:

```powershell
Set-Location frontend
$env:VITE_API_BASE_URL = "$ApiUrl/api/v1"
npm.cmd run lint
npm.cmd run build
firebase.cmd deploy --only hosting --project $ProjectId
Remove-Item Env:VITE_API_BASE_URL
Set-Location ..
```

Verify the returned Hosting URL, SPA deep links, browser API requests, CORS,
unauthenticated `401`/`403` behavior, and viewer/admin authorization before
calling the deployment complete. No public deployment has been performed by
this preparation.

## Verification

Backend checks:

```powershell
Set-Location backend
.\.venv\Scripts\python.exe -m pytest -q
.\.venv\Scripts\python.exe -m alembic history
.\.venv\Scripts\python.exe -m alembic upgrade head --sql
```

`alembic upgrade head --sql` generates PostgreSQL migration SQL without
connecting to a database. `alembic upgrade head` applies migrations and must
only be run against the intended database. Automated backend tests use
SQLite fixtures; they do not verify PostgreSQL migrations or PostgreSQL
concurrency.

Frontend checks:

```powershell
Set-Location frontend
npm.cmd run lint
npm.cmd run build
```

## Authentication and sensitive data

This prototype uses two static bearer tokens from `VIEWER_API_TOKEN` and
`ADMIN_API_TOKEN`; both must be present, at least 32 characters, and distinct.
This is not user-account, password, identity, session, or per-user audit
management. The frontend stores the entered token in the current tab's
`sessionStorage`; an XSS vulnerability in the frontend could expose it. CORS is
restricted to configured origins and does not enable credentialed cookies, but
CORS is not an authentication boundary. Do not expose this development setup
to the public internet: provide TLS, secret management and rotation, production
serving for the frontend, hardened network/database access, and an
identity-aware authorization/audit solution before deployment. Do not use real
patient data in the included synthetic demo setup.
Application logging records provider error types rather than raw provider
messages, and the frontend does not write caught request errors to the browser
console. Standard server access logs still include request paths and status;
restrict log access and never add authorization headers, tokens, or patient
payloads to logs.

## Known limitations

- Demand forecasting is intentionally unavailable: no validated medicine dispensing/consumption series currently supports defensible forecasts.
- AI output is optional and not used to create or approve stock movements. Redistribution proposals require a separate administrator decision.
- Demo records and the seed script are synthetic. They are not operational facility data.
- No Gemini credentials were included or tested. Without a working key, the copilot uses its deterministic database-grounded fallback.
- Backend integration tests currently use SQLite. A PostgreSQL migration, PostgreSQL-backed API workflow, and PostgreSQL concurrency test have not been verified in this environment.
- Docker Compose configuration was validated, and the backend image was built and smoke-tested with a non-default injected `PORT`. A full Compose startup with PostgreSQL and a live database-backed `/api/v1/health` check were not run for this deployment preparation.
- The frontend Docker image runs the Vite development server. It is not a production frontend image.

## Repository layout

```text
backend/      FastAPI application, SQLAlchemy models, Alembic migrations, tests, seed script
frontend/     React, TypeScript, Vite application
docker-compose.yml
README.md
```
