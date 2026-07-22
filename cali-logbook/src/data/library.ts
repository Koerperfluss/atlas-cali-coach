export interface LibraryItem {
    id: string;
    name: string;
    type: 'folder' | 'pdf' | 'markdown' | 'other';
    children?: LibraryItem[];
    url?: string;
    status?: 'synced' | 'error' | 'pending';
}

export const libraryData: LibraryItem[] = [
    {
        id: '1',
        name: 'Training & Wissenschaft',
        type: 'folder',
        children: [
            {
                id: '1-1',
                name: 'Prilepin Table Isometrics.pdf',
                type: 'pdf',
                status: 'synced',
                url: '/studies/Prilepin_Isometrics.pdf'
            },
            {
                id: '1-2',
                name: 'Hypertrophy for Heavy Athletes.md',
                type: 'markdown',
                status: 'synced'
            }
        ]
    },
    {
        id: '2',
        name: 'Medizinische Evidenz',
        type: 'folder',
        children: [
            {
                id: '2-1',
                name: 'Tendinopathy Prevention.pdf',
                type: 'pdf',
                status: 'synced'
            }
        ]
    }
];
