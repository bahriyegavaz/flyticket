const nodemailer = require('nodemailer');
const PDFDocument = require('pdfkit');

function getTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '');

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === 'true' || port === 465,
    auth: {
      user,
      pass,
    },
  });
}

function getEmailText({ ticket, flight }) {
  return [
    `FlyTicket e-ticket #${ticket.ticket_id}`,
    `Passenger: ${ticket.passenger_name} ${ticket.passenger_surname}`,
    `From: ${flight.from_city_name}`,
    `To: ${flight.to_city_name}`,
    `Departure: ${formatDateTime(flight.departure_time)}`,
    `Arrival: ${formatDateTime(flight.arrival_time)}`,
    `Seat: ${ticket.seat_number || 'Not selected'}`,
    `Price: ₺${flight.price}`,
  ].join('\n');
}

function getPdfAttachment({ ticket, pdfBuffer }) {
  return {
    filename: `eticket-${ticket.ticket_id}.pdf`,
    content: pdfBuffer,
    contentType: 'application/pdf',
  };
}

function formatDateTime(value) {
  return new Date(value).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function createTicketPdfBuffer({ ticket, flight }) {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];

    document.on('data', chunk => chunks.push(chunk));
    document.on('end', () => resolve(Buffer.concat(chunks)));
    document.on('error', reject);

    document.fillColor('#4f46e5').rect(0, 0, 595, 120).fill();
    document.fillColor('white').fontSize(24).font('Helvetica-Bold').text('FlyTicket E-Ticket', 48, 30);
    document.fontSize(11).font('Helvetica').text(`Ticket ID: #${ticket.ticket_id}`, 48, 65);

    document.moveDown(3);
    document.fillColor('#0f172a').fontSize(16).font('Helvetica-Bold').text('Passenger Information');
    document.moveDown(0.5);
    document.fontSize(11).font('Helvetica').text(`Name: ${ticket.passenger_name} ${ticket.passenger_surname}`);
    document.text(`Email: ${ticket.passenger_email}`);
    document.text(`Phone: ${ticket.passenger_phone}`);

    document.moveDown(1.5);
    document.fontSize(16).font('Helvetica-Bold').text('Flight Information');
    document.moveDown(0.5);
    document.fontSize(11).font('Helvetica').text(`From: ${flight.from_city_name}`);
    document.text(`To: ${flight.to_city_name}`);
    document.text(`Departure: ${formatDateTime(flight.departure_time)}`);
    document.text(`Arrival: ${formatDateTime(flight.arrival_time)}`);
    document.text(`Seat: ${ticket.seat_number || 'Not selected'}`);
    document.text(`Price: ₺${flight.price}`);

    document.moveDown(1.5);
    document.fontSize(10).fillColor('#64748b').text('Please keep this ticket for boarding and travel records.');

    document.end();
  });
}

function buildTicketEmailHtml({ ticket, flight }) {
  return `
    <div style="font-family: Arial, sans-serif; color: #0f172a; line-height: 1.6;">
      <div style="background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; padding: 24px; border-radius: 16px 16px 0 0;">
        <h1 style="margin: 0; font-size: 24px;">FlyTicket E-Ticket</h1>
        <p style="margin: 8px 0 0; opacity: 0.95;">Booking confirmed for ticket #${ticket.ticket_id}</p>
      </div>
      <div style="border: 1px solid #e2e8f0; border-top: 0; border-radius: 0 0 16px 16px; padding: 24px;">
        <h2 style="margin: 0 0 12px; font-size: 18px;">Passenger</h2>
        <p style="margin: 4px 0;">${ticket.passenger_name} ${ticket.passenger_surname}</p>
        <p style="margin: 4px 0 20px; color: #475569;">${ticket.passenger_email}</p>
        <p style="margin: 4px 0 20px; color: #475569;">${ticket.passenger_phone || ''}</p>

        <h2 style="margin: 0 0 12px; font-size: 18px;">Flight Details</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #64748b;">From</td><td style="padding: 6px 0; font-weight: 700;">${flight.from_city_name}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">To</td><td style="padding: 6px 0; font-weight: 700;">${flight.to_city_name}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Departure</td><td style="padding: 6px 0; font-weight: 700;">${formatDateTime(flight.departure_time)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Arrival</td><td style="padding: 6px 0; font-weight: 700;">${formatDateTime(flight.arrival_time)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Seat</td><td style="padding: 6px 0; font-weight: 700;">${ticket.seat_number || 'Not selected'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Price</td><td style="padding: 6px 0; font-weight: 700;">₺${flight.price}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Ticket ID</td><td style="padding: 6px 0; font-weight: 700;">#${ticket.ticket_id}</td></tr>
        </table>

        <p style="margin: 20px 0 0; color: #475569; font-size: 13px;">
          Please keep this email for your records. You can also download the PDF ticket from the confirmation page.
        </p>
      </div>
    </div>
  `;
}

async function sendTicketEmail({ ticket, flight }) {
  const pdfBuffer = await createTicketPdfBuffer({ ticket, flight });
  const attachment = getPdfAttachment({ ticket, pdfBuffer });
  const emailText = getEmailText({ ticket, flight });
  const emailHtml = buildTicketEmailHtml({ ticket, flight });

  const transport = getTransport();

  if (!transport) {
    return { sent: false, reason: 'SMTP not configured' };
  }

  const fromAddress = process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim();

  await transport.sendMail({
    from: fromAddress,
    to: ticket.passenger_email,
    subject: `FlyTicket e-ticket #${ticket.ticket_id}`,
    html: emailHtml,
    text: emailText,
    attachments: [attachment],
  });

  return { sent: true, provider: 'smtp' };
}

module.exports = { sendTicketEmail };