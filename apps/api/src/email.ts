import nodemailer from 'nodemailer';
import type { ContactMessageInput } from './contact-validation.ts';

export class EmailNotConfiguredError extends Error {
  constructor(missing: string[]) {
    super(`Missing email configuration: ${missing.join(', ')}`);
    this.name = 'EmailNotConfiguredError';
  }
}

export interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
}

export function readEmailConfig(): EmailConfig {
  const host = process.env.SMTP_HOST?.trim();
  const portInput = process.env.SMTP_PORT?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim() || user;
  const port = portInput ? Number(portInput) : 587;

  const missing: string[] = [];
  if (!host) missing.push('SMTP_HOST');
  if (!user) missing.push('SMTP_USER');
  if (!pass) missing.push('SMTP_PASS');
  if (!to) missing.push('CONTACT_TO_EMAIL');
  if (!Number.isInteger(port) || port <= 0 || port > 65535) missing.push('SMTP_PORT');

  if (missing.length > 0 || !host || !user || !pass || !to || !from) {
    throw new EmailNotConfiguredError(missing);
  }

  return { host, port, secure: port === 465, user, pass, from, to };
}

export interface ContactEmailContent {
  subject: string;
  text: string;
}

function singleLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

// The company name is public branding, so the API reads the same VITE_COMPANY_NAME
// variable as the frontend and falls back to the original name when it is unset.
function readCompanyName(): string {
  return process.env.VITE_COMPANY_NAME?.trim() || 'SolarFit';
}

export function buildContactEmail(input: ContactMessageInput): ContactEmailContent {
  const companyName = readCompanyName();
  const lines = [
    `Ім'я: ${input.name}`,
    `Email: ${input.email}`,
    `Телефон: ${input.phone}`,
  ];

  if (input.topic) lines.push(`Сторінка: ${input.topic}`);

  lines.push(
    '',
    input.message,
    '',
    '---',
    `Надіслано з форми консультації на сайті ${companyName}`,
  );

  return {
    subject: `${singleLine(companyName)} — консультація: ${singleLine(input.name)}`,
    text: lines.join('\n'),
  };
}

export function sendContactMessage(input: ContactMessageInput): void {
  const config = readEmailConfig();
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
    // No send timeouts: the request waits for the mail server to answer.
  });
  const content = buildContactEmail(input);

  // Deliver in the background so the HTTP response does not wait for the SMTP
  // handshake and transfer. A failure is logged; the visitor already saw success.
  void transport.sendMail({
    from: config.from,
    to: config.to,
    replyTo: input.email,
    subject: content.subject,
    text: content.text,
  }).catch((error: unknown) => {
    console.error('Contact email delivery failed:', error);
  });
}
