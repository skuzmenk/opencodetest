import { useCallback, useEffect, useRef, useState } from 'react';

export type CopyStatus = 'idle' | 'copied' | 'failed';

// Copies text with the async Clipboard API and falls back to the legacy
// textarea + execCommand path when the API is missing or blocked
// (for example on a plain HTTP origin that is not localhost).
async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '0';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export function useCopyToClipboard(resetDelayMs = 2500) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(resetTimer.current), []);

  const copy = useCallback(
    async (text: string) => {
      const copied = await writeToClipboard(text);
      setStatus(copied ? 'copied' : 'failed');

      window.clearTimeout(resetTimer.current);
      if (copied) {
        resetTimer.current = window.setTimeout(() => setStatus('idle'), resetDelayMs);
      }
    },
    [resetDelayMs],
  );

  return { status, copy };
}
