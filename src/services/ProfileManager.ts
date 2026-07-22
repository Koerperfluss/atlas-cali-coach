/**
 * ProfileManager - Handles user onboarding and profile state.
 * Keeps track of training experience, goal-setting and current neural capacity.
 */
export interface UserProfile {
    id: string;
    name: string;
    experienceLevel: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'ELITE';
    goal: 'STRENGTH' | 'STABILITY' | 'HYPERTROPHY' | 'SKILL_ACQUISITION';
    currentNeuralCapacity: number; // 0-100
    onboardingComplete: boolean;
    preferredLanguage: 'DE' | 'EN';
    injuryHistory: string[];
    weight: number;
    height: number;
    armSpan: number;
    torsoLength: number;
}

export class ProfileManager {
    private static PROFILE_KEY = 'atlas_user_profile';

    static async saveProfile(profile: UserProfile): Promise<void> {
        localStorage.setItem(this.PROFILE_KEY, JSON.stringify(profile));
    }

    static async loadProfile(): Promise<UserProfile | null> {
        const profile = localStorage.getItem(this.PROFILE_KEY);
        return profile ? JSON.parse(profile) : null;
    }

    static async clearProfile(): Promise<void> {
        localStorage.removeItem(this.PROFILE_KEY);
    }

    static async initiateOnboarding(userData: Partial<UserProfile>): Promise<UserProfile> {
        const profile: UserProfile = {
            id: crypto.randomUUID(),
            name: userData.name || 'Athlete',
            experienceLevel: userData.experienceLevel || 'INTERMEDIATE',
            goal: userData.goal || 'STRENGTH',
            currentNeuralCapacity: 100,
            onboardingComplete: true,
            preferredLanguage: userData.preferredLanguage || 'DE',
            injuryHistory: userData.injuryHistory || [],
            weight: userData.weight || 75,
            height: userData.height || 180,
            armSpan: userData.armSpan || 180,
            torsoLength: userData.torsoLength || 70,
        };
        await this.saveProfile(profile);
        return profile;
    }
}
