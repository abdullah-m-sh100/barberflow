export const SHOP_ADDRESS = 'Rainbow Street 14, Jabal Amman, Amman';

/** data: URL for an .ics file, so "Add to calendar" works with any calendar app. */
export function icsHref(b, serviceName = 'Haircut') {
  const z = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//BarberFlow//EN', 'BEGIN:VEVENT',
    `UID:${b._id}@barberflow`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(b.startAt)}`, `DTEND:${z(b.endAt)}`,
    `SUMMARY:${serviceName} — BarberFlow`, `LOCATION:${SHOP_ADDRESS}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}
