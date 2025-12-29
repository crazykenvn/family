import nodemailer from 'nodemailer';
import config from '../config/config.js';
import { logger } from '../utils/logger.js';
import { ApiError } from '../utils/response.js';

let transporter = null;

const canSend = () => {
  if (config.emailDisabled) return false;
  if (!config.smtpHost) return false;
  return true;
};

const getTransporter = () => {
  if (transporter || !canSend()) return transporter;

  transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure,
    auth: config.smtpUser
      ? {
          user: config.smtpUser,
          pass: config.smtpPass
        }
      : undefined
  });

  return transporter;
};

const buildUrl = (path, token) => {
  const base = config.appBaseUrl || 'http://localhost:3000';
  const url = new URL(path, base);
  if (token) {
    url.searchParams.set('token', token);
  }
  return url.toString();
};

const renderTemplate = ({ title, message, ctaUrl, ctaText, footer }) => {
  const safeTitle = title || 'Notification';
  const safeText = message || '';
  const safeCta = ctaUrl
    ? `<p><a href="${ctaUrl}" style="background:#0f172a;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;display:inline-block">${ctaText}</a></p>`
    : '';
  const safeFooter = footer ? `<p style="color:#6b7280;font-size:12px">${footer}</p>` : '';

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="font-family:Arial, sans-serif;background:#f8fafc;margin:0;padding:24px">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;padding:24px">
    <h2 style="margin:0 0 16px 0;color:#0f172a">${safeTitle}</h2>
    <p style="margin:0 0 16px 0;color:#334155;line-height:1.5">${safeText}</p>
    ${safeCta}
    ${safeFooter}
  </div>
</body>
</html>`;
};

export const sendEmail = async ({ to, subject, text, html }) => {
  if (!to || !subject) {
    return;
  }

  if (!canSend()) {
    logger.info({ to, subject }, 'Email skipped (disabled or missing SMTP config)');
    return;
  }

  const mailer = getTransporter();
  if (!mailer) {
    logger.warn({ to, subject }, 'Email skipped (transport unavailable)');
    return;
  }

  try {
    await mailer.sendMail({
      from: config.emailFrom,
      to,
      subject,
      text,
      html
    });
  } catch (err) {
    logger.error({ err, to, subject }, 'Email delivery failed');
    throw new ApiError(503, 'SERVICE_UNAVAILABLE', 'Email service unavailable');
  }
};

export const sendPasswordResetEmail = async (user, token) => {
  const url = buildUrl('/reset-password', token);
  const subject = 'Password reset';
  const text = `Reset your password: ${url}`;
  const html = renderTemplate({
    title: 'Reset your password',
    message: 'Click the button below to set a new password for your account.',
    ctaUrl: url,
    ctaText: 'Reset password',
    footer: 'If you did not request a password reset, you can ignore this email.'
  });

  await sendEmail({ to: user.email, subject, text, html });
};

export const sendVerificationEmail = async (user, token) => {
  const url = buildUrl('/verify-email', token);
  const subject = 'Verify your email';
  const text = `Verify your email: ${url}`;
  const html = renderTemplate({
    title: 'Verify your email',
    message: 'Please confirm your email address to finish setting up your account.',
    ctaUrl: url,
    ctaText: 'Verify email',
    footer: 'If you did not create an account, you can ignore this email.'
  });

  await sendEmail({ to: user.email, subject, text, html });
};
