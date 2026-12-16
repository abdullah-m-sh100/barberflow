// Mirrors server/src/config/services.js
export const SERVICES = [
  {
    key: 'haircut',
    name: 'Haircut',
    durationMin: 20,
    price: 8,
    blurb: 'Clipper and scissor work, neck line cleaned, styled to finish.',
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c',
  },
  {
    key: 'haircut_beard',
    name: 'Haircut + Beard',
    durationMin: 35,
    price: 12,
    blurb: 'The full cut, then beard shaped and lined with a straight razor.',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a',
  },
];

export const HOURS = [
  { days: 'Saturday – Thursday', time: '10:00 – 14:00, 16:00 – 21:00' },
  { days: 'Friday', time: 'Closed' },
];
