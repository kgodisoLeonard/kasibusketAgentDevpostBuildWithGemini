# KasiBusket Agent — Devpost submission package

## Problem
KasiBusket Agent helps small businesses and local communities access AI-powered commerce tools for onboarding, recommendations, delivery coordination, and customer support.

## Solution
This project combines:
- a production-style backend with authentication and a persistent user store
- Google sign-in for real customer onboarding
- Gemini-backed AI responses for the deployed product experience
- Huawei Cloud support as a secondary AI provider for enterprise compatibility

## AI-native operations
- authenticated users can sign in with Google
- the backend hosts protected AI endpoints for real customer assistance
- the app includes shopping, delivery, recommendation, and owner dashboard flows

## Google Cloud / Gemini requirement
- Google OAuth is supported through the Google Identity Services flow
- Gemini API calls are routed through the backend when a Gemini key is configured
- the app can be deployed to Google Cloud Run, Vercel, or Render with the environment variables in .env.local/.env.example

## Deployment notes
1. Set VITE_GOOGLE_CLIENT_ID and VITE_GEMINI_API_KEY in your deployment environment.
2. Keep the secrets in your deployment platform’s secret manager.
3. Start the backend with the Dockerfile or the Node server.

## Submission evidence checklist
- public GitHub repository
- live URL
- 3-minute demo video
- revenue and customer evidence
- AI agent logs / API usage screenshots
