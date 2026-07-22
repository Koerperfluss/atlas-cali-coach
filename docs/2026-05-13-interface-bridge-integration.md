# Interface Bridge & AI Coach Integration Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the static exercise database into an asynchronous API-ready service and integrate real-time AI coaching instructions into the Logbook.

**Architecture:** 
1. Decouple exercise data into a JSON "API" file.
2. Refactor `ExerciseDB` to be an async service.
3. Update `LogbookGrid` and `MainHub` to handle async data and display AI instructions.
4. Immediate Vercel deployment after each task.

**Tech Stack:** React (TypeScript), Vite, Vercel CLI.

---

### Task 1: Exercise Data Migration to API Structure

**Files:**
- Create: `src/data/exercises.json`
- Modify: `src/services/ExerciseDB.ts`

- [ ] **Step 1: Create the JSON data file**

```json
{
  "exercises": [
    {
      "id": "push_up",
      "name": "Push Up",
      "markers": {
        "muscleGroup": "Chest/Triceps",
        "primaryMarkers": ["elbow_tuck", "chest_depth", "core_rigidity"],
        "criticalFailurePoints": ["lumbar_sag", "elbow_flaring"]
      },
      "standardTempo": "2-1-1-0",
      "targetFormScore": 0.8
    },
    {
      "id": "pull_up",
      "name": "Pull Up",
      "markers": {
        "muscleGroup": "Lats/Biceps",
        "primaryMarkers": ["scapular_depression", "full_range_of_motion", "chest_up"],
        "criticalFailurePoints": ["shoulder_shrugging", "kipping_motion"]
      },
      "standardTempo": "2-0-1-1",
      "targetFormScore": 0.75
    }
  ]
}
```

- [ ] **Step 2: Update ExerciseDB to fetch from JSON**

```typescript
import exerciseData from '../data/exercises.json';

export class ExerciseDB {
    static async getExercise(id: string) {
        // Simulate network latency
        await new Promise(resolve => setTimeout(resolve, 500));
        return exerciseData.exercises.find(ex => ex.id === id);
    }

    static async getAllExercises() {
        await new Promise(resolve => setTimeout(resolve, 500));
        return exerciseData.exercises;
    }
}
```

- [ ] **Step 3: Verify with build**

Run: `npm run build`
Expected: SUCCESS

- [ ] **Step 4: Deploy to Vercel**

Run: `npx vercel --prod --yes`

---

### Task 2: AI Coach Logic Integration in Logbook

**Files:**
- Modify: `src/ui/logbook/LogbookGrid.tsx`
- Modify: `src/services/AtlasAICoach.ts`

- [ ] **Step 1: Add AI Instruction display to LogbookGrid**

```tsx
// Inside LogbookGrid.tsx
{atlasAnalysis && (
    <div className="p-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl mb-6">
        <h5 className="text-orange-500 font-black text-[10px] uppercase tracking-widest mb-2">AI Atlas Instructions</h5>
        <ul className="space-y-1">
            {atlasAnalysis.suggestions.map((s: string, i: number) => (
                <li key={i} className="text-xs font-bold text-white/80 flex gap-2">
                    <span className="text-orange-500">→</span> {s}
                </li>
            ))}
        </ul>
    </div>
)}
```

- [ ] **Step 2: Connect AtlasAICoach to the analysis button**

```typescript
// Update MainHub.tsx onAnalyze to use AtlasAICoach.generateInstructions
const instructions = AtlasAICoach.generateInstructions(
    'RECOVERED', 
    { tut: 30, prilepinScore: 90, isWithinSweetspot: true },
    [], 
    0.9, 
    { experienceLevel: 'ADVANCED' }
);
setAtlasAnalysis({ suggestions: instructions.map(i => i.message) });
```

- [ ] **Step 3: Verify with build**

Run: `npm run build`
Expected: SUCCESS

- [ ] **Step 4: Deploy to Vercel**

Run: `npx vercel --prod --yes`
