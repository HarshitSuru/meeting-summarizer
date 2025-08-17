import nodemailer from 'nodemailer';

export async function sendSummaryEmail(summary, recipients) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  const info = await transporter.sendMail({
    from: process.env.FROM_EMAIL,
    to: recipients.join(','),
    subject: 'Meeting Summary',
    html: `
      <div style="font-family: Arial, sans-serif; line-height: 1.4;">
        <h2 style="margin-bottom:8px;">Meeting Summary</h2>
        <div>${summary.replace(/\n/g, '<br/>')}</div>
      </div>
    `
  });

  return info;
}