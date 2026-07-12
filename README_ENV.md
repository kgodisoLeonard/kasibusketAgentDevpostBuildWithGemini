Environment files and secrets
================================

This project uses environment variables to store API keys and runtime configuration.

- `.env.example` — Template of environment variables for both frontend (Vite) and backend. Safe to commit.
- `.env.local` — Local development secrets. DO NOT commit this file or share its contents. Add it to your global `.gitignore` and rotate any keys if they were previously committed.

Security checklist
- If you find real API keys in the repository history, rotate those keys immediately with the provider (Google, Gemini, Huawei, Supabase).
- Keep `.env.local` out of source control and only populate it on development machines and CI secrets stores.

How to use
1. Copy `.env.example` to `.env.local` and fill in real values locally:

```powershell
copy .env.example .env.local
# then edit .env.local with your secrets
```

2. For deployment, inject secrets using your hosting provider's secret manager (Vercel/Render/GCP Secret Manager/Azure Key Vault). Do NOT commit secrets into the repo.
