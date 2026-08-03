/**
 * ATLAS Cali Coach — localStorage → JSON Migration Tool
 * ============================================================================
 * NON-DESTRUCTIVE, READ-ONLY export of the browser's training data that the
 * client stores in `localStorage` under the `atlas_*` / `sascha_*` keys.
 *
 * It only reads keys and writes a JSON file — it never calls removeItem and
 * never overwrites the React state that owns these keys.
 *
 * Run in a browser console:
 *     (await import('/path/to/migrate_localstorage.ts')).main()
 *
 * Run from Node (for validation / offline backup):
 *     node migrate_localstorage.ts
 *     node migrate_localstorage.ts --storage=fixture.json --out=backup.json
 *     # --storage points to a JSON object simulating localStorage for testing.
 *
 * Output shape (to stdout and optionally to --out):
 *     {
 *       "exportedAt": "…ISO…",
 *       "source": "localStorage",
 *       "keys": { "<key>": { "present": bool, "type": "array|object|string|number|null", "bytes": n } },
 *       "data": { "<key>": <parsed value or raw string> },
 *       "sessionsCount": n,
 *       "exerciseLogCount": n
 *     }
 */

// ESM imports for the Node CLI path. Browsers that bundle this file must map
// these Node built-ins (or use the exported functions with their own storage).
import { readFileSync } from 'node:fs';
import { promises as fsPromises } from 'node:fs';
import { dirname, resolve as resolvePath } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

interface StorageLike {
  getItem(key: string): string | null;
}

/** Keys the Cali Coach client persists in localStorage (see src/context/AppProvider.tsx). */
const KNOWN_KEYS = [
  'atlas_sessions',
  'atlas_profile',
  'atlas_user_profile',
  'atlas_training_plan',
  'atlas_chat',
  'atlas_gtg_state',
  'atlas_week',
  'atlas_block',
  'atlas_agent_phase',
  'atlas_is_outdoor',
  'atlas_api_key',
  'atlas_gemini_api_key',
  'sascha_gemini_api_key',
  'sascha_rehab_history',
];

function typeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

/** Best-effort parse of a stored string; falls back to the raw string. */
function parseValue(raw: string): { value: unknown; parsed: boolean } {
  try {
    return { value: JSON.parse(raw), parsed: true };
  } catch {
    return { value: raw, parsed: false };
  }
}

/** Count sessions and exercise/set rows in a typical atlas_sessions array. */
function summarizeData(data: Record<string, unknown>): { sessions: number; exerciseLog: number } {
  let sessions = 0;
  let exerciseLog = 0;
  const anyArray = data['atlas_sessions'] as Array<Record<string, unknown>> | undefined;
  if (Array.isArray(anyArray)) {
    sessions = anyArray.length;
    for (const session of anyArray) {
      const ex = session?.['exercises'];
      if (Array.isArray(ex)) {
        for (const e of ex) {
          exerciseLog += Array.isArray(e?.['sets']) ? (e['sets'] as unknown[]).length : 0;
        }
      }
    }
  }
  return { sessions, exerciseLog };
}

/** Read-only snapshot of every known key from the provided storage. */
export function readLocalStorage(storage: StorageLike): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const key of KNOWN_KEYS) {
    const raw = storage.getItem(key);
    if (raw === null) continue;
    result[key] = parseValue(raw).value;
  }
  return result;
}

/** Build the full export object. Pure — no side effects besides reads. */
export function buildExport(storage: StorageLike): Record<string, unknown> {
  const data = readLocalStorage(storage);
  const keys: Record<string, { present: boolean; type: string; bytes?: number }> = {};
  for (const key of KNOWN_KEYS) {
    const raw = storage.getItem(key);
    if (raw === null) {
      keys[key] = { present: false, type: 'missing' };
      continue;
    }
    const { parsed, value } = (() => {
      try {
        return { parsed: true, value: JSON.parse(raw) };
      } catch {
        return { parsed: false, value: raw };
      }
    })();
    keys[key] = {
      present: true,
      type: parsed ? typeOf(value) : 'string(unparsed)',
      bytes: Buffer.byteLength(raw, 'utf8'),
    };
  }
  const counts = summarizeData(data);
  return {
    exportedAt: new Date().toISOString(),
    source: 'localStorage (read-only)',
    keys,
    data,
    sessionsCount: counts.sessions,
    exerciseLogCount: counts.exerciseLog,
  };
}

/** Create a minimal in-memory StorageLike from a JS object (browser or tests). */
export function memoryStorage(entries: Record<string, string>): StorageLike {
  return { getItem: (key: string) => (key in entries ? entries[key] : null) };
}


/** Resolve which storage to use depending on the environment. */
function resolveStorage(args: string[]): StorageLike {
  const arg = (name: string): string | undefined => {
    for (let i = 0; i < args.length; i++) {
      if (args[i] === name && args[i + 1]) return args[i + 1];
      if (args[i].startsWith(`${name}=`)) return args[i].slice(name.length + 1);
    }
    return undefined;
  };
  // Browser: real localStorage is present.
  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    return window.localStorage;
  }
  // Node: load a fixture object if provided (for offline validation).
  const fixturePath = arg('--storage');
  if (fixturePath) {
    const entries = JSON.parse(readFileSync(fixturePath, 'utf8')) as Record<string, string>;
    return memoryStorage(entries);
  }
  return memoryStorage({}); // No data available → empty export.
}

/** Entry point. Non-destructive: only reads from storage, never writes back. */
export async function main(args: string[] = process.argv.slice(2)): Promise<string> {
  const arg = (name: string): string | undefined => {
    for (let i = 0; i < args.length; i++) {
      if (args[i] === name && args[i + 1]) return args[i + 1];
      if (args[i].startsWith(`${name}=`)) return args[i].slice(name.length + 1);
    }
    return undefined;
  };
  const storage = resolveStorage(args);
  const payload = buildExport(storage);

  const outPath = arg('--out');
  if (outPath) {
    const dir = dirname(resolvePath(outPath));
    await fsPromises.mkdir(dir, { recursive: true });
    await fsPromises.writeFile(resolvePath(outPath), JSON.stringify(payload, null, 2), 'utf8');
  }

  const text = JSON.stringify(payload, null, 2);
  console.log(text);
  return text;
}

// Runs when executed directly as a Node CLI script, skipped on import.
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv &&
  process.argv.length > 1 &&
  (fileURLToPath(import.meta.url) === resolvePath(process.argv[1]) ||
    pathToFileURL(resolvePath(process.argv[1])).href === import.meta.url);

if (isDirectRun) {
  void main(process.argv.slice(2));
}


