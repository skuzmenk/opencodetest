import { useId, useState, type FormEvent } from 'react';
import { ApiError, sendContactMessage } from './api.ts';
import { CONTACT_EMAIL, PHONE_HREF, PHONE_NUMBER } from './contact.ts';
import { MailIcon, PhoneIcon } from './icons.tsx';
import { getMessages, type Locale } from './i18n.ts';
import { useCopyToClipboard } from './useCopyToClipboard.ts';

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
const PHONE_PREFIX = '+38';
const PHONE_DIGITS = 10;
const PHONE_PATTERN = /^0\d{9}$/;
const SEND_TIMEOUT_MS = 30_000;

// The field holds the 10-digit national number only. A pasted international
// number such as +380971234567 is reduced to 0971234567.
function normalizePhoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length > PHONE_DIGITS && digits.startsWith('38')) {
    digits = digits.slice(2);
  }
  return digits.slice(0, PHONE_DIGITS);
}

function isPhoneValid(digits: string): boolean {
  return PHONE_PATTERN.test(digits);
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: unknown }).name === 'AbortError'
  );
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
  const { status: copyStatus, copy: copyEmail } = useCopyToClipboard();

  const nameId = `${baseId}-name`;
  const emailId = `${baseId}-email`;
  const phoneId = `${baseId}-phone`;
  const messageId = `${baseId}-message`;
  const headingId = `${baseId}-heading`;

  function validate(): boolean {
    const next: FieldErrors = {};

    if (!name.trim()) next.name = m.errContactName;
    if (!email.trim() || !EMAIL_PATTERN.test(email.trim())) next.email = m.errContactEmail;
    if (!isPhoneValid(phone)) next.phone = m.errContactPhone;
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

    // A hanging request (SMTP or network problem) must not leave the form stuck.
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

    try {
      await sendContactMessage(
        {
          name: name.trim(),
          email: email.trim(),
          phone: `${PHONE_PREFIX}${phone}`,
          message: message.trim(),
          topic,
        },
        controller.signal,
      );
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setErrors({});
      setSendState('sent');
    } catch (error) {
      setSendState('idle');

      if (isAbortError(error)) {
        setSendError(m.contactSendTimeout(CONTACT_EMAIL));
        return;
      }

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
          ? m.contactSendErrorConfig(CONTACT_EMAIL)
          : m.contactSendError,
      );
    } finally {
      clearTimeout(timeoutId);
    }
  }

  const inputClass =
    'mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none';
  const phoneInputClass =
    'w-full rounded-r-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none';
  const errorClass = 'mt-1 text-xs text-red-400';
  const isSending = sendState === 'sending';

  return (
    <section
      id="consultation"
      aria-labelledby={headingId}
      className="mt-12 scroll-mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-8"
    >
      <div className="max-w-2xl">
        <h2 id={headingId} className="text-xl font-bold text-zinc-100 sm:text-2xl">
          {m.contactHeading}
        </h2>
        <p className="mt-2 text-sm text-zinc-400">{m.contactIntro}</p>
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <span className="text-sm text-zinc-400">{m.contactDirectLabel}</span>
        <a
          href={PHONE_HREF}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700"
        >
          <PhoneIcon className="h-4 w-4 text-amber-400" />
          {PHONE_NUMBER}
        </a>
        <button
          type="button"
          onClick={() => void copyEmail(CONTACT_EMAIL)}
          aria-label={m.copyEmailLabel(CONTACT_EMAIL)}
          title={m.copyEmailLabel(CONTACT_EMAIL)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
        >
          <MailIcon className="h-4 w-4 text-amber-400" />
          <span className="break-all">{CONTACT_EMAIL}</span>
        </button>
        {copyStatus !== 'idle' && (
          <span
            role="status"
            className={`text-xs ${
              copyStatus === 'copied' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {copyStatus === 'copied' ? m.emailCopied : m.emailCopyFailed}
          </span>
        )}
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
            <div className="mt-1 flex">
              <span
                aria-hidden="true"
                className="inline-flex items-center rounded-l-lg border border-r-0 border-zinc-700 bg-zinc-800 px-3 text-sm font-semibold text-zinc-400"
              >
                {PHONE_PREFIX}
              </span>
              <input
                id={phoneId}
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                value={phone}
                onChange={(event) => {
                  setPhone(normalizePhoneDigits(event.target.value));
                  clearFieldError('phone');
                }}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={`${phoneId}-hint${errors.phone ? ` ${phoneId}-error` : ''}`}
                className={phoneInputClass}
              />
            </div>
            <p id={`${phoneId}-hint`} className="mt-1 text-xs text-zinc-500">
              {m.phoneHint}
            </p>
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
    </section>
  );
}
