import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EmailNotConfiguredError, sendContactMessage } from './email.ts';
import { app } from './server.ts';

vi.mock('./email.ts', () => ({
  EmailNotConfiguredError: class EmailNotConfiguredError extends Error {},
  sendContactMessage: vi.fn(),
}));

const mockedSendContactMessage = vi.mocked(sendContactMessage);

const validMessage = {
  name: 'Олена',
  email: 'olena@example.com',
  phone: '+380 97 123 45 67',
  message: 'Цікавить комплект на 10 кВт для черепичного даху.',
  topic: 'Консультація щодо каталогу',
};

describe('POST /api/contact', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('sends a valid message and answers with the contact resource', async () => {
    mockedSendContactMessage.mockReturnValue(undefined);

    const response = await request(app)
      .post('/api/contact')
      .send({ ...validMessage, name: '  Олена ', message: '  Привіт  ' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ contactMessage: { sent: true } });
    expect(mockedSendContactMessage).toHaveBeenCalledWith({
      ...validMessage,
      name: 'Олена',
      message: 'Привіт',
    });
  });

  it('rejects invalid input with per-field errors and sends nothing', async () => {
    const response = await request(app)
      .post('/api/contact')
      .send({ name: '', email: 'not-an-email', phone: 'abc', message: '' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('validation_error');
    expect(response.body.error.fields.map((field: { field: string }) => field.field).sort()).toEqual([
      'email',
      'message',
      'name',
      'phone',
    ]);
    expect(mockedSendContactMessage).not.toHaveBeenCalled();
  });

  it('answers 503 when the SMTP settings are not configured', async () => {
    mockedSendContactMessage.mockImplementation(() => {
      throw new EmailNotConfiguredError(['SMTP_HOST', 'SMTP_PASS']);
    });

    const response = await request(app).post('/api/contact').send(validMessage);

    expect(response.status).toBe(503);
    expect(response.body).toEqual({
      error: { code: 'email_not_configured', message: 'Email sending is not configured' },
    });
    expect(JSON.stringify(response.body)).not.toContain('SMTP_PASS');
  });

  it('answers 500 without leaking SMTP details when delivery cannot start', async () => {
    mockedSendContactMessage.mockImplementation(() => {
      throw new Error('SMTP auth failed for sender@example.com: secret');
    });

    const response = await request(app).post('/api/contact').send(validMessage);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'internal_error', message: 'Could not send the message' },
    });
    expect(JSON.stringify(response.body)).not.toContain('secret');
    expect(response.body).not.toHaveProperty('stack');
  });
});
