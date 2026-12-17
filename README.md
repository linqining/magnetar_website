# MagnetarVM Website

Production-ready React + TypeScript + Vite + Tailwind CSS website for **MagnetarVM**, pre-configured for zero-config deployment on Vercel.

## Local Development

```bash
npm install
npm run dev
```

## Build & Verification

```bash
npm run type-check
npm run lint
npm run build
npm run preview
```

## Deploy to Vercel

### Option 1: Vercel CLI

```bash
vercel        # preview deployment
vercel --prod # production deployment
```

### Option 2: Git Integration

1. Push this directory to a GitHub / GitLab / Bitbucket repository.
2. Import the repository in the [Vercel Dashboard](https://vercel.com/new).
3. Vercel automatically detects `vercel.json` (`framework: vite`, `buildCommand: npm run build`, `outputDirectory: dist`, and SPA route rewrites).
