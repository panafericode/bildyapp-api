import nodemailer from "nodemailer";
import { config } from "../config/index.js";

const createTransporter = () => {
  if (!config.gmailSmtpUser || !config.gmailAppPassword) {
    throw new Error("Missing Gmail SMTP credentials");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: config.gmailSmtpUser,
      pass: config.gmailAppPassword
    }
  });
};

const sendMail = async ({
  to,
  subject,
  text,
  html
}: {
  to: string;
  subject: string;
  text: string;
  html: string;
}) => {
  if (process.env.NODE_ENV === "test") {
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: `"BildyApp" <${config.gmailSmtpUser}>`,
    to,
    subject,
    text,
    html
  });
};

export const mailService = {
  async sendVerificationCode({ to, code }: { to: string; code: string }) {
    await sendMail({
      to,
      subject: "BildyApp verification code",
      text: `Your verification code is: ${code}`,
      html: `<p>Your verification code is: <b>${code}</b></p>`
    });
  },

  async sendTestEmail() {
    if (!config.gmailTo) {
      throw new Error("Missing GMAIL_TO destination email");
    }

    await sendMail({
      to: config.gmailTo,
      subject: "BildyApp test email",
      text: `This is a test email from BildyApp. Timestamp: ${new Date().toISOString()}`,
      html: `<p>This is a test email from <b>BildyApp</b>.</p><p>Timestamp: ${new Date().toISOString()}</p>`
    });
  }
};
