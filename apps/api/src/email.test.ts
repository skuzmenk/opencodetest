import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EmailNotConfiguredError,
  buildContactEmail,
  readEmailConfig,
  sendContactMessage,
} from './email.ts';

const { createTransportMock, sendMailMock } = vi.hoisted(() => {
  const sendMailMock = vi.fn();
  return {
    createTransportMock: vi.fn(() => ({ sendMail: sendMailMock })),
    sendMailMock,
  };
});

vi.mock('nodemailer', () => ({
  default: { createTransport: createTransportMock },
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('buildContactEmail', () => {
  it('includes the entered contact details and removes line breaks from the subject', () => {
    const content = buildContactEmail({
      name: 'Олена\r\nBcc: someone@example.com',
      email: 'olena@example.com',
      phone: '+380 97 123 45 67',
      message: 'Цікавить комплект на 10 кВт.',
      topic: 'Консультація щодо каталогу',
    });

    expect(content.subject).toBe(
      'SolarFit — консультація: Олена Bcc: someone@example.com',
    );
    expect(content.text).toContain('Ім\'я: Олена');
    expect(content.text).toContain('Email: olena@example.com');
    expect(content.text).toContain('Телефон: +380 97 123 45 67');
    expect(content.text).toContain('Сторінка: Консультація щодо каталогу');
    expect(content.text).toContain('Цікавить комплект на 10 кВт.');
  });

  it('brands the subject and footer with VITE_COMPANY_NAME', () => {
    vi.stubEnv('VITE_COMPANY_NAME', '  SunWorks  ');

    const content = buildContactEmail({
      name: 'Олена',
      email: 'olena@example.com',
      phone: '+380971234567',
      message: 'Привіт',
      topic: 'Консультація щодо каталогу',
    });

    expect(content.subject).toBe('SunWorks — консультація: Олена');
    expect(content.text).toContain('на сайті SunWorks');
  });
});

describe('readEmailConfig', () => {
  it('throws when the SMTP settings are missing', () => {
    expect(() => readEmailConfig()).toThrow(EmailNotConfiguredError);
  });

  it('reads SMTP settings, defaults the port to 587 and the sender to SMTP_USER', () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('SMTP_USER', 'sender@example.com');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.com');

    expect(readEmailConfig()).toEqual({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      user: 'sender@example.com',
      pass: 'secret',
      from: 'sender@example.com',
      to: 'owner@example.com',
    });
  });

  it('uses implicit TLS on port 465', () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('SMTP_PORT', '465');
    vi.stubEnv('SMTP_USER', 'sender@example.com');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.com');
    vi.stubEnv('CONTACT_FROM_EMAIL', 'noreply@example.com');

    const config = readEmailConfig();

    expect(config.port).toBe(465);
    expect(config.secure).toBe(true);
    expect(config.from).toBe('noreply@example.com');
  });
});

describe('sendContactMessage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('starts SMTP delivery without waiting for the mail server', () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('SMTP_USER', 'sender@example.com');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.com');
    // A promise that never settles: the call must return anyway.
    sendMailMock.mockReturnValue(new Promise(() => {}));

    expect(() =>
      sendContactMessage({
        name: 'Олена',
        email: 'olena@example.com',
        phone: '+380971234567',
        message: 'Привіт',
      }),
    ).not.toThrow();

    expect(createTransportMock).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      auth: { user: 'sender@example.com', pass: 'secret' },
    });
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'owner@example.com',
        replyTo: 'olena@example.com',
        subject: 'SolarFit — консультація: Олена',
      }),
    );
  });

  it('throws when the SMTP settings are missing', () => {
    expect(() =>
      sendContactMessage({
        name: 'Олена',
        email: 'olena@example.com',
        phone: '+380971234567',
        message: 'Привіт',
      }),
    ).toThrow(EmailNotConfiguredError);
  });

  it('logs a delivery failure instead of rejecting', async () => {
    vi.stubEnv('SMTP_HOST', 'smtp.example.com');
    vi.stubEnv('SMTP_USER', 'sender@example.com');
    vi.stubEnv('SMTP_PASS', 'secret');
    vi.stubEnv('CONTACT_TO_EMAIL', 'owner@example.com');
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    sendMailMock.mockRejectedValue(new Error('SMTP auth failed'));

    sendContactMessage({
      name: 'Олена',
      email: 'olena@example.com',
      phone: '+380971234567',
      message: 'Привіт',
    });
    await Promise.resolve();
    await Promise.resolve();

    expect(errorSpy).toHaveBeenCalledWith(
      'Contact email delivery failed:',
      expect.any(Error),
    );
    errorSpy.mockRestore();
  });
});
