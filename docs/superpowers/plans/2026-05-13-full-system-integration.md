# Atlas Commercial V2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement the final versions of the core engines, services, and UI components for the Atlas Cali Commercial V2 system, including 12-Set logic, 5-step reasoning, and local persistence.

**Architecture:**
- **Core Logic:** `src/core/SessionManager.ts` acts as the single source of truth for session state and neural/volume limits.
- **Coaching Logic:** `src/services/AtlasCoTChain.ts` processes raw metrics into high-fidelity coaching instructions using a 5-step reasoning chain.
- **Persistence:** `src/services/LogbookService.ts` ensures data persists across reloads via `localStorage`.
- **UI:** `STITCH` design principles (black background, high contrast, functional density) applied across `LogbookGrid`, `PerformanceDashboard`, and `MainHub`.

**Tech Stack:** React, TypeScript, Tailwind CSS, Lucide-React, Framer Motion.

---

### Task 1: Core Session Management (12-Set Hard Limits)

**Files:**
- Modify: `src/core/SessionManager.ts`

- [ ] **Step 1: Implement hard volume limits and CNS lock logic.**
  - Add `SKILL` (6 sets) and `STRENGTH` (12 sets) limits.
  - Implement `checkKillSwitch` logic.
  - Add session locking mechanism when CNS is critical.

- [ ] **Step 2: Commit.**
  ```bash
  git add src/core/SessionManager.ts
  git commit -m "feat(core): implement 12-set hard limits and cns kill-switch"
  ```

### Task 2: Coaching Logic Bank (5-Step Reasoning)

**Files:**
- Create: `src/services/AtlasCoTChain.ts`

- [ ] **Step 1: Create `AtlasCoTChain.ts` with 5-step reasoning.**
  - Steps: 1. Input Observation, 2. Neural Load Analysis, 3. Biomechanical Error Mapping, 4. Strategic Correction, 5. Instruction Generation.

- [ ] **Step 2: Commit.**
  ```bash
  git add src/services/AtlasCoTChain.ts
  git commit -m "feat(services): implement AtlasCoTChain with 5-step reasoning"
  ```

### Task 3: Performance Dashboard (Live Metrics)

**Files:**
- Modify: `src/ui/PerformanceDashboard.tsx`

- [ ] **Step 1: Enhance `PerformanceDashboard.tsx` with live ZNS and SSC metrics.**
  - Use `STITCH` design (High-Contrast, Functional Density).
  - Add visual gauges for ZNS Score and SSC Efficiency.

- [ ] **Step 2: Commit.**
  ```bash
  git add src/ui/PerformanceDashboard.tsx
  git commit -m "feat(ui): update performance dashboard with live metrics"
  ```

### Task 4: Persistence Layer (LogbookService)

**Files:**
- Create: `src/services/LogbookService.ts`

- [ ] **Step 1: Implement `LogbookService.ts` for localStorage persistence.**
  - Use the snippet provided in the user prompt.

- [ ] **Step 2: Commit.**
  ```bash
  git add src/services/LogbookService.ts
  git commit -m "feat(services): implement logbook service for persistence"
  ```

### Task 5: Exercise Database Distillation

**Files:**
- Modify: `src/data/exercises.json`

- [ ] **Step 1: Distill biomechanical markers into `exercises.json`.**
  - Ensure every exercise has `primaryMarkers`, `science` metadata, and `zns_impact_multiplier`.

- [ ] **Step 2: Commit.**
  ```bash
  git add src/data/exercises.json
  git commit -m "feat(data): distill biomechanical markers in exercises database"
  ```

### Task 6: UI Integration (LogbookGrid & MainHub Wiring)

**Files:**
- Modify: `src/ui/logbook/LogbookGrid.tsx`
- Create: `src/components/MainHub.tsx`
- Modify: `src/App.tsx`
- Delete: `src/ui/MainHub.tsx`

- [ ] **Step 1: Finalize `LogbookGrid.tsx` with full UI specs.**
- [ ] **Step 2: Create `src/components/MainHub.tsx` and wire everything together.**
- [ ] **Step 3: Update `src/App.tsx` to use the new `MainHub`.**
- [ ] **Step 4: Cleanup unused `src/ui/MainHub.tsx`.**

- [ ] **Step 5: Commit.**
  ```bash
  git add src/ui/logbook/LogbookGrid.tsx src/components/MainHub.tsx src/App.tsx
  git rm src/ui/MainHub.tsx
  git commit -m "feat(ui): finalize logbook grid and wire main hub"
  ```

### Task 7: Production Deployment

- [ ] **Step 1: Run build.**
  ```bash
  npm run build
  ```

- [ ] **Step 2: Push to main.**
  ```bash
  git push origin main
  ```

- [ ] **Step 3: Deploy to Vercel.**
  ```bash
  npx vercel --prod --yes
  ```

---
**Status: READY FOR EXECUTION**
