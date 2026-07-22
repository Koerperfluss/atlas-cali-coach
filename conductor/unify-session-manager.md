# Implementation Plan: Unify SessionManager & Fix Build

## Objective
Resolve the current build errors caused by duplicate `SessionManager` implementations (`src/state/SessionManager.ts` vs `src/core/SessionManager.ts`) and integrate the pending `SSCEngine` logic to complete the STUFE 1 roadmap goals.

## Scope & Impact
- Merging `src/state/SessionManager.ts` and `src/core/SessionManager.ts` into a single source of truth in `src/core/`.
- Fixing broken imports in `src/ui/logbook/LogbookContext.tsx`, `src/ui/MainHub.tsx`, and `src/ui/PerformanceDashboard.tsx`.
- Linking `SSCEngine.analyzeSet` within the unified `SessionManager` to activate the SSC (Time Under Tension) logic.

## Proposed Solution
1. **Consolidate Types**: Move `ExerciseSet` and related core types to `src/types/WorkoutTypes.ts`.
2. **Unify `SessionManager`**: 
   - Combine the React-friendly state properties (`CurrentWorkoutState`, `sessionLogs`) from the `state` version with the strict safety logic (12-Set Limit, ZNS Score, `SSCEngine` calls) from the `core` version.
   - Implement a clear Singleton pattern `SessionManager.getInstance()`.
3. **Update UI Contexts**: 
   - Refactor `LogbookContext.tsx` to use the unified `SessionManager`.
   - Ensure `MainHub.tsx` can correctly subscribe to or read the session state.
4. **Cleanup**: Remove `src/state/SessionManager.ts` to prevent future confusion.

## Verification
- Run `npm run build` to confirm zero TypeScript compilation errors.
- Verify that `SSCEngine` metrics are correctly calculated when a set is logged.