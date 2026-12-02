// Public contact details shared by the header/footer and the consultation form.
// Override them with VITE_CONTACT_PHONE and VITE_CONTACT_EMAIL in .env.
// Vite embeds these values in the frontend build, so they are public, not secrets.
const DEFAULT_PHONE_NUMBER = '+380971234567';
const DEFAULT_CONTACT_EMAIL = 'example@gmail.com';

function readContactValue(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed || fallback;
}

export const PHONE_NUMBER = readContactValue(
  import.meta.env.VITE_CONTACT_PHONE,
  DEFAULT_PHONE_NUMBER,
);
export const CONTACT_EMAIL = readContactValue(
  import.meta.env.VITE_CONTACT_EMAIL,
  DEFAULT_CONTACT_EMAIL,
);
export const PHONE_HREF = `tel:${PHONE_NUMBER.replace(/[^\d+]/g, '')}`;
