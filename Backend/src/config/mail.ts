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

export function isResendConfigured(): boolean {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const placeholderKeys = new Set([
    're_your_api_secret_key',
    're_xxxxxxxxx',
  ]);
  return Boolean(
    apiKey &&
      apiKey.startsWith('re_') &&
      !placeholderKeys.has(apiKey)
  );
}

export const transporter = nodemailer.createTransport(mailConfig);
