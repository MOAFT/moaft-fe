import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";

type ModalProps = {
  labelledBy: string;
  onClose: () => void;
  closeOnBackdrop?: boolean;
  className?: string;
  dialogClassName?: string;
  children: ReactNode;
};

export default function Modal({
  labelledBy,
  onClose,
  closeOnBackdrop = false,
  className = "",
  dialogClassName = "",
  children,
}: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();

    return () => {
      dialog.close();
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right ||
            event.clientY < top || event.clientY > bottom) {
          onClose();
        }
      }}
      className={`m-auto w-[calc(100%_-_2rem)] max-w-[480px] rounded-moaft-l bg-surface-light p-0 backdrop:bg-black/60 ${dialogClassName}`}
    >
      <div className={`flex flex-col gap-moaft-gap-l p-moaft-padding-xl ${className}`}>
        {children}
      </div>
    </dialog>
  );
}
