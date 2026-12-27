import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const smtpPort = parseInt(process.env.SMTP_PORT || '465', 10);
const smtpSecure = process.env.SMTP_SECURE
  ? process.env.SMTP_SECURE.toLowerCase() === 'true'
  : smtpPort === 465;

export const mailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: (process.env.SMTP_USER || '').trim(),
    // Strip spaces from Gmail/Google Workspace 16-char App Passwords
    pass: (process.env.SMTP_PASS || '').replace(/\s+/g, ''),
  },
};

export function isSmtpConfigured(): boolean {
  const { host, auth } = mailConfig;
  const placeholderValues = new Set([
    're_your_api_secret_key',
    'your_gmail_app_password',
    'your_app_password',
  ]);
  return Boolean(
    host &&
      auth.user &&
      auth.pass &&
      !placeholderValues.has(auth.pass)
  );
}

export const transporter = nodemailer.createTransport(mailConfig);
