# Cali Logbook & PWA Hub Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Clean up the local Cali Logbook project, ensure production readiness, and integrate it robustly into the Antigravity PWA Hub for reliable iPhone access via Cloudflare Tunnel.

**Architecture:** Nginx Reverse Proxy routing traffic to a locally hardened Vite/React application and external AI Studio redirects, packaged within a standalone iOS PWA.

**Tech Stack:** React, Vite, Node.js/npm, Nginx, Docker, Cloudflare Tunnel.

---

### Phase 1: Evaluierung & Cleanup (Status Quo)

**Goal:** Ensure the codebase in `~/cali-plan/cali-logbook` is clean, dependencies are fresh, and the app builds without errors.

- [ ] **Step 1: Dependency Reset**
  - Navigate to `/Users/saschalagler/cali-plan/cali-logbook`.
  - Delete `node_modules` and `package-lock.json`.
  - Run `npm install` to regenerate the lockfile and download fresh dependencies.
- [ ] **Step 2: Linter & Build Audit**
  - Run `npm run build` to verify the production build succeeds and catch hidden TypeScript/React errors.
  - Resolve any critical warnings or errors generated during the build process.
- [ ] **Step 3: Asset Review (`src/assets`)**
  - Inspect `/Users/saschalagler/cali-plan/cali-logbook/src/assets` for unused or unoptimized images/files.
  - Remove files that are no longer needed to optimize the bundle size for mobile hotspot loading.

### Phase 2: Lokale Härtung (Antigravity Readiness)

**Goal:** Make the Cali Logbook application run persistently and bind to the local network IP so it's accessible from the iPhone.

- [ ] **Step 1: Host-Binding in Vite**
  - Update `vite.config.ts` (or `package.json` scripts) to include `--host 0.0.0.0`. This ensures the dev/preview server listens on the local network IP (e.g., `172.20.10.2`) instead of just `localhost`.
- [ ] **Step 2: Persistent Process Management**
  - Implement a mechanism to keep the app running in the background. Options include writing a simple `Dockerfile` for the Cali Logbook or using `pm2`.
  - Start the Cali Logbook service in detached mode so it survives terminal closures.

### Phase 3: PWA-Hub Integration & Routing

**Goal:** Replace fragile iframe setups with robust Nginx reverse proxy routing inside the Antigravity PWA.

- [ ] **Step 1: Nginx Configuration Update**
  - Create a custom `nginx.conf` in `/Users/saschalagler/antigravity-pwa/`.
  - Configure Nginx to route `/cali` to the locally hardened Cali Logbook (e.g., `http://172.20.10.2:5173`) and `/aistudio` as a redirect to the Google Cloud URL.
  - Mount this `nginx.conf` into the `pwa-server` service in `docker-compose.yml`.
- [ ] **Step 2: PWA Frontend Refactoring**
  - Update `/Users/saschalagler/antigravity-pwa/public/index.html` to use native HTML links or JavaScript routing pointing to the new Nginx paths, rather than using nested iframes.
  - Verify that the `manifest.json` and `sw.js` (Service Worker) are correctly configured.
- [ ] **Step 3: Tunnel Restart & Verification**
  - Restart the `docker-compose` stack in `~/antigravity-pwa`.
  - Retrieve the new Cloudflare Tunnel URL and verify access on the iPhone.
