export interface LibraryItem {
    id: string;
    name: string;
    type: 'folder' | 'file' | 'pdf' | 'markdown' | 'csv';
    size?: string;
    date?: string;
    status?: 'synced' | 'pending' | 'error';
    url?: string;
    children?: LibraryItem[];
}

export const libraryData: LibraryItem[] = [
    {
        id: 'cat-1',
        name: '1. Isometrics & Tendons (FL/Planche)',
        type: 'folder',
        status: 'synced',
        children: [
            { id: 'study-1', name: 'Oranchuk et al. (2019) - Isometric Training Adaptations', type: 'pdf', size: '2.4 MB', status: 'synced' },
            { id: 'study-2', name: 'Mersmann et al. (2017) - Tendon Adaptation Time Course', type: 'pdf', size: '1.8 MB', status: 'synced' },
            { id: 'study-3', name: 'Bohm et al. (2015) - Tendon Stiffness & Loading', type: 'pdf', size: '3.1 MB', status: 'synced' }
        ]
    },
    {
        id: 'cat-2',
        name: '2. Hypertrophy & Volume',
        type: 'folder',
        status: 'synced',
        children: [
            { id: 'study-4', name: 'Currier et al. (2023) - Hypertrophy: Reps vs Load', type: 'pdf', size: '4.2 MB', status: 'synced' },
            { id: 'study-5', name: 'Schoenfeld et al. (2017) - Dose-Response Volume', type: 'pdf', size: '2.1 MB', status: 'synced' },
            { id: 'study-6', name: 'Baz-Valle et al. (2022) - RPE vs %1RM', type: 'pdf', size: '1.5 MB', status: 'synced' }
        ]
    },
    {
        id: 'cat-3',
        name: '3. Stretching & Mobility',
        type: 'folder',
        status: 'synced',
        children: [
            { id: 'study-7', name: 'Warneke et al. (2022) - Long-Duration Stretching', type: 'pdf', size: '1.9 MB', status: 'synced' },
            { id: 'study-8', name: 'Vechin et al. (2021) - Stretching & Hypertrophy', type: 'pdf', size: '2.8 MB', status: 'synced' }
        ]
    },
    {
        id: 'cat-4',
        name: '4. Recovery & Periodization',
        type: 'folder',
        status: 'synced',
        children: [
            { id: 'study-10', name: 'Helms et al. (2014) - Evidence-Based Periodization', type: 'pdf', size: '5.1 MB', status: 'synced' }
        ]
    },
    {
        id: 'cat-5',
        name: '5. My Research & Compendiums',
        type: 'folder',
        status: 'synced',
        children: [
            { id: 'comp-1', name: 'Evidenzbasiertes Calisthenics Kompendium', type: 'pdf', size: 'PDF', status: 'synced', url: '/studies/Calisthenics_Kompendium.pdf' },
            { id: 'comp-2', name: 'Detaillierte Erklärung (Evidenzbasierte Ergebnisse)', type: 'pdf', size: 'PDF', status: 'synced', url: '/studies/Detaillierte_Erklaerung.pdf' },
            { id: 'comp-3', name: 'Info Zusammenfassung', type: 'pdf', size: 'PDF', status: 'synced', url: '/studies/Info_Zusammenfassung.pdf' },
            { id: 'comp-4', name: 'Recherche Anleitung', type: 'pdf', size: 'PDF', status: 'synced', url: '/studies/Recherche_Anleitung.pdf' }
        ]
    },
    {
        id: 'cat-6',
        name: '6. Technique & Guides',
        type: 'folder',
        status: 'synced',
        children: [
            { 
                id: 'guide-1', 
                name: 'High-Hip Pike Setup (Straddle Planche)', 
                type: 'markdown', 
                size: 'GUIDE', 
                status: 'synced',
                url: '/images/high-hip-setup.jpg' // Using the image as the "url" for now, or we could handle markdown content differently
            },
            {
                id: 'guide-2',
                name: 'Parallette Metrics (20cm)',
                type: 'markdown',
                size: 'DATA',
                status: 'synced'
            }
        ]
    }
];
