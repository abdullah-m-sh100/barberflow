import nodemailer from 'nodemailer';

let transporter;

function getTransporter() {
  if (transporter) return transporter;
  if (process.env.SMTP_USER) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  } else {
    // No SMTP configured: log the email instead of sending it.
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

const fmt = (d) =>
  new Intl.DateTimeFormat('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
  }).format(d);

const layout = (title, body) => `
  <div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:auto;color:#1a2332">
    <p style="font-weight:700;font-size:18px;margin:0 0 24px">BarberFlow</p>
    <h1 style="font-size:22px;margin:0 0 12px">${title}</h1>
    ${body}
    <p style="color:#6b7280;font-size:13px;margin-top:32px">Need to change something? Open My bookings on barberflow.app.</p>
  </div>`;

async function send(to, subject, html) {
  try {
    const info = await getTransporter().sendMail({ from: process.env.MAIL_FROM, to, subject, html });
    if (!process.env.SMTP_USER) console.log(`[mail:dev] ${subject} -> ${to}`);
    return info;
  } catch (err) {
    // A failed email must never fail the booking itself.
    console.error('Mail error:', err.message);
  }
}

export function sendBookingConfirmed(user, booking, service) {
  return send(
    user.email,
    `Booked: ${service.name}, ${fmt(booking.startAt)}`,
    layout(
      'Your chair is booked',
      `<p>${service.name} (${booking.durationMin} min) on <b>${fmt(booking.startAt)}</b>.</p>
       <p>Price: ${booking.price} JOD, paid at the shop.</p>`
    )
  );
}

export function sendBookingCancelled(user, booking, service) {
  return send(
    user.email,
    `Cancelled: ${service.name}, ${fmt(booking.startAt)}`,
    layout(
      'Your booking is cancelled',
      `<p>${service.name} on <b>${fmt(booking.startAt)}</b> has been cancelled.</p>
       <p>The slot is free again. Book a new time whenever suits you.</p>`
    )
  );
}
