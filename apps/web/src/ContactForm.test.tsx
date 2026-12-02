import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ContactForm from './ContactForm.tsx';

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ContactForm', () => {
  it('validates the name, email, phone and message before sending anything', () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal('fetch', fetchMock);

    render(<ContactForm locale="uk" topic="Консультація щодо обладнання з каталогу" />);

    expect(screen.getByRole('heading', { name: 'Потрібна консультація?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'example@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:example@gmail.com',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Надіслати повідомлення' }));

    expect(screen.getByText('Вкажіть ім’я')).toBeInTheDocument();
    expect(screen.getByText('Вкажіть коректний email')).toBeInTheDocument();
    expect(screen.getByText('Вкажіть коректний номер телефону')).toBeInTheDocument();
    expect(screen.getByText('Напишіть повідомлення')).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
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
      phone: '+380 97 123 45 67',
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
        'Надсилання повідомлень ще не налаштоване на сервері. Напишіть, будь ласка, на example@gmail.com напряму.',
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
});
