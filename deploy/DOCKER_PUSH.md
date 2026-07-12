Building and pushing Docker images
=================================

This document shows how to build and push the frontend and backend images to a container registry.

Options: Docker Hub, GitHub Container Registry (ghcr.io)

1) Build locally

```bash
# from repo root
docker-compose build --pull --no-cache
```

2) Run locally

```bash
docker-compose up -d
# backend: http://localhost:4000
# frontend: http://localhost
```

3) Tag & push to Docker Hub

```bash
# replace <username> and <repo> with your Docker Hub repo
docker build -f server/Dockerfile -t <username>/kasibusket-backend:latest ./
docker push <username>/kasibusket-backend:latest

docker build -f Dockerfile -t <username>/kasibusket-frontend:latest ./
docker push <username>/kasibusket-frontend:latest
```

4) Push to GitHub Container Registry (ghcr.io)

```bash
# authenticate: https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry
docker build -f server/Dockerfile -t ghcr.io/<org_or_user>/kasibusket-backend:latest ./
docker push ghcr.io/<org_or_user>/kasibusket-backend:latest

docker build -f Dockerfile -t ghcr.io/<org_or_user>/kasibusket-frontend:latest ./
docker push ghcr.io/<org_or_user>/kasibusket-frontend:latest
```

5) Notes
- Use your CI (GitHub Actions) to build and push images on tags or merges to `main`.
- Store secrets in your CI/host secret manager — do not bake them into images.

6) Deploy to Google Cloud Run (using GHCR images)

Prerequisites:
- Create a GCP project and enable the Cloud Run API.
- Create a service account with the `roles/run.admin` and `roles/iam.serviceAccountUser` roles (and `roles/storage.admin` if your service needs to access GCS).
- Add the service account JSON to GitHub Secrets as `GCP_SA_KEY` and set `GCP_PROJECT` to your project id.

Deployment (CI):
- The repository includes `.github/workflows/deploy-cloudrun.yml` which deploys the backend image `ghcr.io/<owner>/kasibusket-backend:latest` to Cloud Run.
- The workflow runs automatically after the `Build and publish Docker images` workflow completes, or it can be triggered manually.

Frontend Google sign-in (build-time)

If you use Google Sign-in in the frontend, the Vite variable `VITE_GOOGLE_CLIENT_ID` must be available at build time. Add the following GitHub secret to your repository:

- `VITE_GOOGLE_CLIENT_ID` — Google OAuth client ID for your application.

The build workflow reads this secret and passes it to the frontend Docker build so the generated static site includes the client ID.

Notes:
- If the image in GHCR is private, ensure the Cloud Run service has access to pull from GHCR or make the image public.
- You can set `SERVICE_NAME` and `REGION` by editing the workflow or providing repository-level variables.

Smoke tests

- The Cloud Run deploy workflows include lightweight smoke tests:
	- Backend: verifies `https://<backend-url>/health` returns HTTP 200.
	- Frontend: verifies the frontend root returns HTTP 200.

If a smoke test fails, the deploy workflow will fail and print the remote response for debugging.
