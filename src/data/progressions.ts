export const BANDS = {
    ultra_light: { name: 'Ultra Light', resistance: '2-7kg', dimensions: '208 x 0,64 x 0,45 cm' },
    light: { name: 'Light', resistance: '5-15kg', dimensions: '208 x 1,3 x 0,45 cm' },
    medium: { name: 'Medium', resistance: '10-30kg', dimensions: '208 x 2,2 x 0,45 cm' },
    heavy: { name: 'Heavy', resistance: '20-40kg', dimensions: '208 x 3,2 x 0,45 cm' },
    none: { name: 'Kein Band', resistance: '0kg', dimensions: '-' }
};

export const PROGRESSION_STEPS = {
    planche: [
        { id: 'tuck', name: 'Tuck Planche', minHold: 10 },
        { id: 'adv-tuck', name: 'Adv Tuck Planche', minHold: 8 },
        { id: 'adv-open-tuck', name: 'Adv Open Tuck', minHold: 6 },
        { id: '90-degree', name: '90° / Low Straddle', minHold: 5 },
        { id: 'full', name: 'Full Planche', minHold: 3 }
    ],
    front_lever: [
        { id: 'tuck', name: 'Tuck FL', minHold: 15 },
        { id: 'adv-tuck', name: 'Adv Tuck FL', minHold: 12 },
        { id: 'half-lay', name: 'Half Lay FL', minHold: 8 },
        { id: 'straddle-half-lay', name: 'Straddle Half Lay', minHold: 6 },
        { id: 'full', name: 'Full FL', minHold: 5 }
    ]
};
