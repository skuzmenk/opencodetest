import { useId, useState, type FormEvent } from 'react';
import { ApiError, sendContactMessage } from './api.ts';
import { CONTACT_EMAIL, CONTACT_MAILTO } from './contact.ts';
import { getMessages, type Locale } from './i18n.ts';

interface ContactFormProps {
  locale: Locale;
  topic: string;
}

type FieldErrors = {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
};

type SendState = 'idle' | 'sending' | 'sent';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^[+()\d\s.-]+$/;

function isPhoneValid(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return PHONE_ALLOWED_PATTERN.test(value) && digits.length >= 7 && digits.length <= 15;
}

export default function ContactForm({ locale, topic }: ContactFormProps) {
  const m = getMessages(locale);
  const baseId = useId();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sendState, setSendState] = useState<SendState>('idle');
  const [sendError, setSendError] = useState<string>();

  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const phoneId = `${baseId}-phone`;
  const messageId = `${baseId}-message`;
  const headingId = `${baseId}-heading`;

  function validate(): boolean {
    const next: FieldErrors = {};

    if (!name.trim()) next.name = m.errContactName;
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) next.email = m.errContactEmail;
    if (!phone.trim() || !isPhoneValid(phone.trim())) next.phone = m.errContactPhone;
    if (!message.trim()) next.message = m.errContactMessage;

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function clearFieldError(field: keyof FieldErrors) {
    if (errors[field]) setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendState === 'sending') return;
    if (!validate()) return;

    setSendState('sending');
    setSendError(undefined);

    try {
      await sendContactMessage({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
        topic,
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setErrors({});
      setSendState('sent');
    } catch (error) {
      setSendState('idle');

      if (error instanceof ApiError && error.fields.length > 0) {
        const next: FieldErrors = {};
        for (const field of error.fields) {
          if (field.field === 'name') next.name = m.errContactName;
          if (field.field === 'email') next.email = m.errContactEmail;
          if (field.field === 'phone') next.phone = m.errContactPhone;
          if (field.field === 'message') next.message = m.errContactMessage;
        }
        if (Object.keys(next).length > 0) {
          setErrors(next);
          return;
        }
      }

      setSendError(
        error instanceof ApiError && error.code === 'email_not_configured'
          ? m.contactSendErrorConfig
          : m.contactSendError,
      );
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none';
  const errorClass = 'mt-1 text-xs text-red-400';
  const isSending = sendState === 'sending';

  return (
    <section
      id="consultation"
      aria-labelledby={headingId}
      className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-8"
    >
      <div className="max-w-2xl">
        <h2 id={headingId} className="text-xl font-bold text-zinc-100 sm:text-2xl">
          {m.contactHeading}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">{m.contactIntro}</p>
      </div>

      {sendState === 'sent' ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 rounded-xl border border-emerald-900/60 bg-emerald-950/40 p-4 sm:p-5"
        >
          <h3 className="text-base font-semibold text-emerald-200">{m.contactSentTitle}</h3>
          <p className="mt-1 text-sm text-emerald-300/90">{m.contactSentBody}</p>
          <button
            type="button"
            onClick={() => setSendState('idle')}
            className="mt-4 inline-flex items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700"
          >
            {m.contactSendAnother}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor={nameId} className="block text-sm font-medium text-zinc-300">
              {m.contactNameLabel}
            </label>
            <input
              id={nameId}
              type="text"
              autoComplete="name"
              maxLength={120}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearFieldError('name');
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${nameId}-error` : undefined}
              className={inputClass}
            />
            {errors.name && (
              <p id={`${nameId}-error`} className={errorClass}>
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={emailId} className="block text-sm font-medium text-zinc-300">
              {m.contactEmailLabel}
            </label>
            <input
              id={emailId}
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                clearFieldError('email');
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${emailId}-error` : undefined}
              className={inputClass}
            />
            {errors.email && (
              <p id={`${emailId}-error`} className={errorClass}>
                {errors.email}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor={phoneId} className="block text-sm font-medium text-zinc-300">
              {m.contactPhoneLabel}
            </label>
            <input
              id={phoneId}
              type="tel"
              autoComplete="tel"
              maxLength={40}
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                clearFieldError('phone');
              }}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? `${phoneId}-error` : undefined}
              className={inputClass}
            />
            {errors.phone && (
              <p id={`${phoneId}-error`} className={errorClass}>
                {errors.phone}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor={messageId} className="block text-sm font-medium text-zinc-300">
              {m.contactMessageLabel}
            </label>
            <textarea
              id={messageId}
              rows={4}
              maxLength={4000}
              value={message}
              placeholder={m.contactMessagePlaceholder}
              onChange={(event) => {
                setMessage(event.target.value);
                clearFieldError('message');
              }}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? `${messageId}-error` : undefined}
              className={inputClass}
            />
            {errors.message && (
              <p id={`${messageId}-error`} className={errorClass}>
                {errors.message}
              </p>
            )}
          </div>

          {sendError && (
            <p
              role="alert"
              className="rounded-xl border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300 sm:col-span-2"
            >
              {sendError}
            </p>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={isSending}
              aria-busy={isSending}
              className="inline-flex w-full items-center justify-center rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {isSending ? m.contactSending : m.contactSubmit}
            </button>
          </div>
        </form>
      )}

      <p className="mt-4 text-xs text-zinc-500">
        {m.contactDirectLabel}{' '}
        <a href={CONTACT_MAILTO} className="font-medium text-amber-400 hover:text-amber-300">
          {CONTACT_EMAIL}
        </a>
      </p>
    </section>
  );
}
