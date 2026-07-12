# KasiBusket Agent — Devpost submission package

## Problem
KasiBusket Agent helps small businesses and local communities access AI-powered commerce tools for onboarding, recommendations, delivery coordination, and customer support.

## Solution
This project combines:
- a production-style backend with authentication and a persistent user store
- Google sign-in for real customer onboarding
- Gemini-backed AI responses for the deployed product experience
- Google Cloud Run deployment and GitHub Actions-based CI/CD for production delivery
- Huawei Cloud support as a secondary AI provider for enterprise compatibility

## AI-native operations
- authenticated users can sign in with Google
- the backend hosts protected AI endpoints for real customer assistance
- the app includes shopping, delivery, recommendation, and owner dashboard flows
- AI decisions are executed live through the backend /api/ai/chat route and the owner-facing dashboards

## Hackathon requirement checklist
- [x] Built a real product with AI-native operations
- [x] Uses at least one Google Cloud product (Cloud Run deployment + Google OAuth)
- [x] Uses Gemini API for deployed LLM calls via the backend
- [x] Has authenticated users and protected backend routes
- [x] Has deployment and CI/CD artifacts for production use
- [x] Has environment variable-based secret management

## Google Cloud / Gemini requirement
- Google OAuth is supported through the Google Identity Services flow
- Gemini API calls are routed through the backend when a Gemini key is configured
- the app can be deployed to Google Cloud Run with the CI workflows in .github/workflows
- the app can also run locally with the environment variables in .env.local/.env.example

## Deployment notes
1. Set VITE_GOOGLE_CLIENT_ID and GEMINI_API_KEY (or VITE_GEMINI_API_KEY) in your deployment environment.
2. Keep the secrets in your deployment platform’s secret manager.
3. Start the backend with the Dockerfile or the Node server.
4. Deploy the frontend and backend images using the included GitHub Actions or Docker Compose.

## Submission evidence checklist
- [ ] public GitHub repository
- [ ] live URL
- [ ] 3-minute demo video
- [ ] revenue and customer evidence
- [ ] AI agent logs / API usage screenshots
- [ ] Google Cloud Run deployment screenshot or URL
- [ ] Gemini API usage screenshot / logs
