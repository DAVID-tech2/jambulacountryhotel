import nodemailer from 'nodemailer';

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass },
  });
}

export async function sendBookingAlertEmail(booking: {
  referenceCode: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  totalUgx: number;
  paymentMethod: string;
  transactionId?: string;
  specialRequests?: string;
}): Promise<boolean> {
  const transporter = getTransporter();
  const to = process.env.ALERT_EMAIL_TO || 'info@jambulacountryhotel.com';
  if (!transporter) return false;

  await transporter.sendMail({
    from: `"Jambula Country Hotel" <${process.env.SMTP_USER}>`,
    to,
    subject: `New Booking ${booking.referenceCode} — ${booking.guestName}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #1a202c; max-width: 600px;">
        <div style="background: #052e23; color: #f7efd9; padding: 20px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0;">New Reservation Received</h2>
          <p style="margin: 4px 0 0;">Reference: <strong>${booking.referenceCode}</strong></p>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 20px; border-radius: 0 0 8px 8px;">
          <p><strong>Guest:</strong> ${booking.guestName}</p>
          <p><strong>Phone:</strong> ${booking.guestPhone}</p>
          <p><strong>Email:</strong> ${booking.guestEmail || 'Not provided'}</p>
          <p><strong>Room:</strong> ${booking.roomName}</p>
          <p><strong>Dates:</strong> ${booking.checkIn} → ${booking.checkOut} (${booking.nights} nights)</p>
          <p><strong>Guests:</strong> ${booking.guests}</p>
          <p><strong>Total:</strong> UGX ${booking.totalUgx.toLocaleString('en-US')}</p>
          <p><strong>Payment Method:</strong> ${booking.paymentMethod}</p>
          ${booking.transactionId ? `<p><strong>MoMo/Airtel Txn ID:</strong> ${booking.transactionId}</p>` : ''}
          ${booking.specialRequests ? `<p><strong>Special Requests:</strong> ${booking.specialRequests}</p>` : ''}
        </div>
      </div>
    `,
  });
  return true;
}

export async function sendInquiryAlertEmail(inquiry: {
  type: string;
  name: string;
  email: string;
  phone: string;
  details: string;
}): Promise<boolean> {
  const transporter = getTransporter();
  const to = process.env.ALERT_EMAIL_TO || 'info@jambulacountryhotel.com';
  if (!transporter) return false;

  await transporter.sendMail({
    from: `"Jambula Country Hotel" <${process.env.SMTP_USER}>`,
    to,
    subject: `New ${inquiry.type.toUpperCase()} Inquiry — ${inquiry.name}`,
    text: `Type: ${inquiry.type}\nName: ${inquiry.name}\nPhone: ${inquiry.phone}\nEmail: ${inquiry.email}\n\nDetails:\n${inquiry.details}`,
  });
  return true;
}
