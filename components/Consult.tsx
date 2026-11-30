'use client';
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { LeadForm } from './LeadForm';

const Ctx = createContext<{ open: () => void }>({ open: () => {} });

/** The one "Безкоштовна консультація" pop-up, available from every page. */
export function ConsultProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const open = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement;
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    lastFocus.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, close]);

  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {isOpen && (
        <div className="modal" role="dialog" aria-modal="true" aria-labelledby="consult-title">
          <button type="button" className="modal-bg" aria-label="Закрити" tabIndex={-1} onClick={close} />
          <div className="modal-box">
            <button ref={closeRef} type="button" className="icon-btn modal-close" aria-label="Закрити" onClick={close}>
              <Icon name="close" size={18} />
            </button>
            <h2 id="consult-title" style={{ fontSize: 26, letterSpacing: '-0.04em', paddingRight: 48 }}>
              Безкоштовна консультація
            </h2>
            <p className="form-msg" style={{ color: 'var(--body)' }}>
              Залиште номер — менеджер зателефонує і розпитає про вашу задачу.
            </p>
            <LeadForm kind="consult" submitLabel="Чекаю на дзвінок" />
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export function ConsultButton({ className = 'btn btn-primary', children = 'Безкоштовна консультація' }: { className?: string; children?: React.ReactNode }) {
  const { open } = useContext(Ctx);
  return (
    <button type="button" className={className} onClick={open}>
      {children}
    </button>
  );
}
