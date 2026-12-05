# Veyron Job Ingest (Chrome extension)

Supervised import of **visible** job-page fields into Veyron. No background scraping, messaging, or auto-apply.

## Supported hosts

- LinkedIn job details
- Naukri job details
- Instahyre job pages
- Indeed job details

## Load unpacked

1. Chrome → Extensions → Developer mode → **Load unpacked**
2. Select this folder: `thinktank_desktop/extensions/veyron-job-ingest`
3. Open a job detail page → click the extension → confirm preview → **Confirm import**

## Auth

Paste a Veyron **access token** (JWT from an authenticated browser session cookie `accessToken`, or login response).  
API base defaults to `http://localhost:3303` (live: `https://service.algoarena.co.in`).

## Backend

`POST /job-agent/jobs/ingest/extension` (Bearer JWT) → normalize / fingerprint / eligibility / match pipeline.
