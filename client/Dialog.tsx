import { ArrowLeft, X } from "lucide-react";
import { type ReactNode, useLayoutEffect, useRef } from "react";

export function Dialog({
  title,
  children,
  close,
  tools,
  layout = "",
  onEscape = close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  tools?: ReactNode;
  layout?: string;
  onEscape?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const trigger = document.activeElement;
    el?.showModal();
    return () => {
      el?.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={layout}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onEscape();
      }}
    >
      <div className="dialogbar">
        {tools ? (
          <button className="back" type="button" aria-label="Quay lại" onClick={close}>
            <ArrowLeft />
            <span>Quay lại</span>
          </button>
        ) : null}
        <strong title={title}>{title}</strong>
        {tools || (
          <button className="icon" aria-label="Đóng" type="button" onClick={close}>
            <X />
          </button>
        )}
      </div>
      {children}
    </dialog>
  );
}
