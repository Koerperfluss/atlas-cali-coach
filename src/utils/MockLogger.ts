import { LogbookService } from '../services/LogbookService';
import type { SessionState } from '../core/SessionManager';

/**
 * A mock logger to test the LogbookService persistence.
 * This is intended for development and debugging purposes.
 */
export class MockLogger {
    public static logMockSession() {
        console.log("Logging a mock session to LocalStorage...");

        const mockSession: SessionState = {
            sessionId: `mock_${crypto.randomUUID()}`,
            exerciseStats: {
                'push_up': 5,
                'pull_up': 4
            },
            isLocked: false,
            lockReason: undefined,
            timestamp: new Date().toISOString(),
            logs: []
        };

        // Use the static method from LogbookService
        LogbookService.saveSession(mockSession);

        console.log("Mock session logged. Check LocalStorage for 'atlas_sessions'.");
    }
}

// Example of how to run it (e.g., from a debug console)
// MockLogger.logMockSession();
