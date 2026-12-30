import { useLayoutEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, subtitle, children }: ModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    const trigger = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      // React may remove the dialog before the browser can restore focus.
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      className="workspace-dialog"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="p-5 sm:p-7">
        <div className="mb-6 flex items-start justify-between gap-3">
          <div>
            <img src="/callflow.svg" width="33" height="33" alt="" className="mb-3" />
            <h2 id={id} className="text-2xl font-bold tracking-[-.045em]">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close dialog"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-slate-100 hover:bg-slate-200">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
