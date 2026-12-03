import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ContactForm from './ContactForm.tsx';
import { CONTACT_EMAIL, PHONE_HREF, PHONE_NUMBER } from './contact.ts';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('ContactForm', () => {
  function fillValidForm() {
    fireEvent.change(screen.getByLabelText('Ваше ім’я'), { target: { value: 'Олена' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'olena@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Телефон'), {
      target: { value: '0971234567' },
    });
    fireEvent.change(screen.getByLabelText('Повідомлення'), { target: { value: 'Привіт' } });
  }

  it('validates the name, email, phone and message before sending anything', () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо обладнання з каталогу" />);

    expect(screen.getByRole('heading', { name: 'Потрібна консультація?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: PHONE_NUMBER })).toHaveAttribute('href', PHONE_HREF);
    expect(
      screen.getByRole('button', { name: `Скопіювати адресу ${CONTACT_EMAIL}` }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    expect(screen.getByText('Вкажіть ім’я')).toBeInTheDocument();
    expect(screen.getByText('Вкажіть коректний email')).toBeInTheDocument();
    expect(screen.getByText('Вкажіть 10 цифр після +38')).toBeInTheDocument();
    expect(screen.getByText('Напишіть повідомлення')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('copies the public email address and announces it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);

    fireEvent.click(
      screen.getByRole('button', { name: `Скопіювати адресу ${CONTACT_EMAIL}` }),
    );

    await waitFor(() => expect(writeText).toHaveBeenCalledWith(CONTACT_EMAIL));
    expect(screen.getByRole('status')).toHaveTextContent('Адресу скопійовано');
  });

  it('falls back to execCommand when the Clipboard API is unavailable', async () => {
    vi.stubGlobal('navigator', {});
    const execCommand = vi.fn().mockReturnValue(true);
    const originalExecCommand = document.execCommand;
    document.execCommand = execCommand;

    try {
      render(<ContactForm locale="en" topic="Consultation about a solar system" />);

      fireEvent.click(
        screen.getByRole('button', { name: `Copy email address ${CONTACT_EMAIL}` }),
      );

      await waitFor(() => expect(execCommand).toHaveBeenCalledWith('copy'));
      expect(screen.getByRole('status')).toHaveTextContent('Address copied');
    } finally {
      document.execCommand = originalExecCommand;
    }
  });

  it('sends the separate email and phone fields to the API and shows a success status', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ contactMessage: { sent: true } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо розрахунку даху" />);

    fireEvent.change(screen.getByLabelText('Ваше ім’я'), { target: { value: 'Олена' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'olena@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Телефон'), {
      target: { value: '+380 97 123 45 67' },
    });
    fireEvent.change(screen.getByLabelText('Повідомлення'), {
      target: { value: 'Цікавить комплект на 10 кВт для черепичного даху.' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Повідомлення надіслано'),
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/contact');
    expect(init?.method).toBe('POST');
    expect(init?.headers).toEqual({ 'Content-Type': 'application/json' });
    expect(JSON.parse(String(init?.body))).toEqual({
      name: 'Олена',
      email: 'olena@example.com',
      phone: '+380971234567',
      message: 'Цікавить комплект на 10 кВт для черепичного даху.',
      topic: 'Консультація щодо розрахунку даху',
    });

    fireEvent.click(screen.getByRole('button', { name: 'Надіслати ще одне' }));
    expect(screen.getByLabelText('Ваше ім’я')).toHaveValue('');
    expect(screen.getByLabelText('Email')).toHaveValue('');
    expect(screen.getByLabelText('Телефон')).toHaveValue('');
    expect(screen.getByLabelText('Повідомлення')).toHaveValue('');
  });

  it('shows a readable error and keeps the entered values when sending fails', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(
          { error: { code: 'internal_error', message: 'Could not send the message' } },
          500,
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);

    fireEvent.change(screen.getByLabelText('Ваше ім’я'), { target: { value: 'Олена' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'olena@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Телефон'), {
      target: { value: '+380971234567' },
    });
    fireEvent.change(screen.getByLabelText('Повідомлення'), { target: { value: 'Привіт' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Не вдалося надіслати повідомлення. Перевірте з’єднання і спробуйте ще раз.',
      ),
    );
    expect(screen.getByLabelText('Ваше ім’я')).toHaveValue('Олена');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('explains when email delivery is not configured on the server', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(
          { error: { code: 'email_not_configured', message: 'Email sending is not configured' } },
          503,
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);

    fireEvent.change(screen.getByLabelText('Ваше ім’я'), { target: { value: 'Олена' } });
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'olena@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Телефон'), {
      target: { value: '+380971234567' },
    });
    fireEvent.change(screen.getByLabelText('Повідомлення'), { target: { value: 'Привіт' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        `Надсилання повідомлень ще не налаштоване на сервері. Напишіть, будь ласка, на ${CONTACT_EMAIL} напряму.`,
      ),
    );
  });

  it('rejects a malformed email but accepts a phone number in English', () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse({ contactMessage: { sent: true } }));
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="en" topic="Consultation about a roof layout" />);

    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Alex' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@invalid' } });
    fireEvent.change(screen.getByLabelText('Phone'), {
      target: { value: '+380 97 123 45 67' },
    });
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hello' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alex@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send message' }));

    return waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Message sent'),
    );
  });

  it('shows the fixed +38 prefix and keeps only 10 digits in the field', () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>());

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);

    expect(screen.getByText('+38')).toBeInTheDocument();
    expect(screen.getByText('10 цифр після +38')).toBeInTheDocument();

    const phoneInput = screen.getByLabelText('Телефон');
    fireEvent.change(phoneInput, { target: { value: '097abc123-45-67' } });
    expect(phoneInput).toHaveValue('0971234567');

    fireEvent.change(phoneInput, { target: { value: '09712345678999' } });
    expect(phoneInput).toHaveValue('0971234567');
  });

  it('normalises a pasted international number to the 10 national digits', () => {
    vi.stubGlobal('fetch', vi.fn<typeof fetch>());

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);

    const phoneInput = screen.getByLabelText('Телефон');
    fireEvent.change(phoneInput, { target: { value: '+38 (097) 123-45-67' } });
    expect(phoneInput).toHaveValue('0971234567');
  });

  it('rejects a phone number that is not 10 digits starting with 0', () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);
    fillValidForm();

    fireEvent.change(screen.getByLabelText('Телефон'), { target: { value: '971234567' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));
    expect(screen.getByText('Вкажіть 10 цифр після +38')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Телефон'), { target: { value: '1971234567' } });
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));
    expect(screen.getByText('Вкажіть 10 цифр після +38')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('aborts a request that hangs for 30 seconds and keeps the typed values', async () => {
    vi.useFakeTimers();
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((_url, init) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'));
        });
      });
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо сонячної системи" />);
    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    expect(screen.getByRole('button', { name: 'Надсилаємо…' })).toBeDisabled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(
      `Надсилання перевищило 30 секунд. Перевірте з’єднання і спробуйте ще раз або напишіть на ${CONTACT_EMAIL}.`,
    );
    expect(screen.getByLabelText('Ваше ім’я')).toHaveValue('Олена');
    expect(screen.getByLabelText('Телефон')).toHaveValue('0971234567');
    expect(screen.getByRole('button', { name: 'Надіслати повідомлення' })).toBeEnabled();
  });
});
