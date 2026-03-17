# Safety Specification Builder — Training Module

Interactive training tool for controls engineers learning to author the Safety Program section of a functional specification.

## Features

- **Cell Overview** — Interactive layout with toggleable device markers showing pushbutton stations, safety devices, and stoppable devices
- **Assignment** — Engineers fill out the Safety Program section (Section 5) of the Functional Specification Template using the provided reference materials  
- **Answer Key** — Password-protected complete answer key for instructors

## Development

```bash
npm install
npm run dev
```

## Deployment

This repo is configured for automatic GitHub Pages deployment. Push to `main` and the GitHub Actions workflow will build and deploy.

The site will be available at: `https://<username>.github.io/safety-training/`

### Manual Setup

1. Create a new repo named `safety-training` on GitHub
2. Push this code to `main`
3. Go to **Settings → Pages → Source** and select **GitHub Actions**
4. The workflow will run automatically on push

## Tech Stack

- React 18
- Vite 5
- Deployed via GitHub Pages
