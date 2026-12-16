// Mirrors server/src/config/services.js. Names and descriptions live in the
// i18n dictionary under services.<key>.
export const SERVICES = [
  { key: 'haircut', durationMin: 20, price: 8, image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c' },
  { key: 'haircut_beard', durationMin: 35, price: 12, image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a' },
];
export const LONGEST_MIN = Math.max(...SERVICES.map((s) => s.durationMin));
export const getService = (key) => SERVICES.find((s) => s.key === key);
