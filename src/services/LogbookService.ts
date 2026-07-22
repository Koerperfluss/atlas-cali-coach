import type { SessionState } from '../core/SessionManager';

export class LogbookService {
  private static readonly STORAGE_KEY = 'atlas_sessions';

  public static saveSession(session: SessionState): void {
    try {
      const existing = this.loadSessions();
      existing.push({ ...session, timestamp: new Date().toISOString() });
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(existing));
    } catch (error) {
      console.error('Storage quota exceeded or inaccessible:', error);
    }
  }

  public static loadSessions(): (SessionState & { timestamp: string })[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      return JSON.parse(data) as (SessionState & { timestamp: string })[];
    } catch {
      return [];
    }
  }

  public static clearSessions(): void {
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
