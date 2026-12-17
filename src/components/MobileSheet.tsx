import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, ReactNode } from 'react';
import { X } from 'lucide-react';

interface MobileSheetProps {
  children: ReactNode;
  onClose: () => void;
  labelledBy: string;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Bottom sheet with a backdrop, scroll lock handled by the parent, plus focus restore and a focus loop. */
export function MobileSheet({ children, onClose, labelledBy }: MobileSheetProps) {
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const id = window.setTimeout(() => closeRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(id);
      if (previous && typeof previous.focus === 'function' && document.contains(previous)) {
        previous.focus({ preventScroll: true });
      }
    };
  }, []);

  const trapTab = (ev: ReactKeyboardEvent<HTMLDivElement>) => {
    if (ev.key !== 'Tab') return;
    const root = sheetRef.current;
    if (!root) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (el) => el.offsetParent !== null || el === document.activeElement,
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (ev.shiftKey) {
      if (active === first || !root.contains(active)) {
        ev.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      ev.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="sheet-layer">
      <div
        className="sheet-backdrop"
        data-testid="drawer-backdrop"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        className="sheet"
        ref={sheetRef}
        data-testid="observation-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        onKeyDown={trapTab}
      >
        <div className="sheet-grab" aria-hidden="true" />
        <button
          ref={closeRef}
          type="button"
          className="sheet-close"
          data-testid="close-drawer"
          aria-label="关闭观测日志"
          onClick={onClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
        <div className="sheet-scroll">{children}</div>
      </div>
    </div>
  );
}
