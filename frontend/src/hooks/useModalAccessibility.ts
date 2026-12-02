import { useCallback, useEffect, useRef, type KeyboardEvent } from 'react';

type UseModalAccessibilityOptions = {
  onClose: () => void;
  closeLocked?: boolean;
};

const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/** Manages initial focus, keyboard trapping, Escape, and focus restoration for a dialog. */
export function useModalAccessibility({ onClose, closeLocked = false }: UseModalAccessibilityOptions) {
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = dialogRef.current;
    if (!dialog) return;

    const initialFocus =
      dialog.querySelector<HTMLElement>('[data-modal-initial-focus]') ??
      dialog.querySelector<HTMLElement>('[autofocus]') ??
      dialog.querySelector<HTMLElement>(focusableSelector) ??
      dialog;
    initialFocus.focus();

    return () => {
      if (trigger?.isConnected) {
        trigger.focus();
      } else {
        document.querySelector<HTMLElement>('[data-modal-focus-fallback]')?.focus();
      }
    };
  }, []);

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape') {
      if (!closeLocked) {
        event.preventDefault();
        onClose();
      }
      return;
    }

    if (event.key !== 'Tab') return;

    const dialog = dialogRef.current;
    if (!dialog) return;
    const focusableElements = Array.from(
      dialog.querySelectorAll<HTMLElement>(focusableSelector),
    ).filter((element) => element.getClientRects().length > 0);
    if (focusableElements.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && (active === first || !dialog.contains(active))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
      event.preventDefault();
      first.focus();
    }
  }, [closeLocked, onClose]);

  return { dialogRef, onKeyDown };
}
