// Service catalogue. Kept in code (not DB) because there are only two and
// their durations drive the slot engine. Prices in JOD.
export const SERVICES = {
  haircut: { key: 'haircut', name: 'Haircut', durationMin: 20, price: 8 },
  haircut_beard: { key: 'haircut_beard', name: 'Haircut + Beard', durationMin: 35, price: 12 },
};

// Granularity of the schedule grid. Every booking occupies whole blocks.
export const SLOT_STEP_MIN = 5;
