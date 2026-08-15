import nodemailer from "nodemailer";

let transporterPromise;

async function getTransporter() {
  if (transporterPromise) return transporterPromise;

  if (process.env.SMTP_HOST) {
    transporterPromise = Promise.resolve(
      nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === "true",
        auth: process.env.SMTP_USER
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
      }),
    );
    return transporterPromise;
  }

  // No SMTP configured — use a disposable Ethereal inbox so email-dependent
  // flows are testable locally without real credentials (preview URL is
  // logged). The "from" address is still whatever the caller sets, so once
  // real SMTP_HOST/USER/PASS are added, delivery switches over with no other
  // code changes.
  transporterPromise = nodemailer.createTestAccount().then((account) =>
    nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: { user: account.user, pass: account.pass },
    }),
  );
  return transporterPromise;
}

export async function sendEmail({ to, subject, text, html, replyTo }) {
  const from = process.env.SMTP_FROM || "Rare Pair <no-reply@rarepair.local>";

  try {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({ from, to, subject, text, html, replyTo });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) console.log(`Email preview (${subject}): ${previewUrl}`);
    return true;
  } catch (err) {
    console.error(`Failed to send email (${subject}):`, err.message);
    return false;
  }
}

export async function sendOtpEmail(to, otp) {
  const sent = await sendEmail({
    to,
    subject: "Your Rare Pair password reset code",
    text: `Your password reset code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your password reset code is <strong>${otp}</strong>.</p><p>It expires in 10 minutes.</p>`,
  });
  // Sending failed even after the Ethereal fallback — surface the code
  // directly so the reset flow stays testable locally.
  if (!sent) console.log(`OTP for ${to}: ${otp}`);
}
