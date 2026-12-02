import { describe, expect, it } from 'vitest';
import { parseContactMessage } from './contact-validation.ts';

describe('parseContactMessage', () => {
  it('accepts and trims a complete message', () => {
    const result = parseContactMessage({
      name: '  Олена ',
      email: ' olena@example.com ',
      phone: ' +380 97 123 45 67 ',
      message: ' Цікавить комплект на 10 кВт. ',
      topic: ' Консультація щодо каталогу ',
    });

    expect(result).toEqual({
      ok: true,
      value: {
        name: 'Олена',
        email: 'olena@example.com',
        phone: '+380 97 123 45 67',
        message: 'Цікавить комплект на 10 кВт.',
        topic: 'Консультація щодо каталогу',
      },
    });
  });

  it('accepts a message without a topic', () => {
    const result = parseContactMessage({
      name: 'Олена',
      email: 'olena@example.com',
      phone: '+380 97 123 45 67',
      message: 'Цікавить комплект на 10 кВт.',
    });

    expect(result).toEqual({
      ok: true,
      value: {
        name: 'Олена',
        email: 'olena@example.com',
        phone: '+380 97 123 45 67',
        message: 'Цікавить комплект на 10 кВт.',
      },
    });
  });

  it('reports every missing field', () => {
    const result = parseContactMessage({});

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors.map((error) => error.field).sort()).toEqual([
      'email',
      'message',
      'name',
      'phone',
    ]);
  });

  it('rejects an invalid email address', () => {
    const result = parseContactMessage({
      name: 'Alex',
      email: 'alex@invalid',
      phone: '+380971234567',
      message: 'Hello',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors).toEqual([
      { field: 'email', message: 'email must be a valid email address' },
    ]);
  });

  it('rejects a phone number with letters or too few digits', () => {
    for (const phone of ['call-me', '12345', '+380971234567890123']) {
      const result = parseContactMessage({
        name: 'Alex',
        email: 'alex@example.com',
        phone,
        message: 'Hello',
      });

      expect(result.ok).toBe(false);
      if (result.ok) continue;
      expect(result.errors.some((error) => error.field === 'phone')).toBe(true);
    }
  });

  it('rejects text fields that exceed their maximum length', () => {
    const result = parseContactMessage({
      name: 'A'.repeat(121),
      email: 'alex@example.com',
      phone: '+380971234567',
      message: 'Hello',
    });

    expect(result.ok).toBe(false);
    if (result.ok) return;

    expect(result.errors).toEqual([
      { field: 'name', message: 'name must be at most 120 characters' },
    ]);
  });

  it('rejects a body that is not a JSON object', () => {
    const result = parseContactMessage('not-an-object');

    expect(result).toEqual({
      ok: false,
      errors: [{ field: 'body', message: 'Request body must be a JSON object' }],
    });
  });
});
