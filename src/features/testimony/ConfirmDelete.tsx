"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import styles from "./admin.module.css";

type ConfirmDeleteProps = {
  action: (formData: FormData) => void | Promise<void>;
  message: string;
  /** The trigger (a submit button, plus any hidden inputs). */
  children: ReactNode;
};

/**
 * Deletion confirm dialog for the testimony admin — a themed modal instead of
 * `window.confirm`. Confirming runs the form's action inside a transition and
 * closes once it settles; the action itself is responsible for refreshing.
 */
export default function ConfirmDelete({
  action,
  message,
  children,
}: ConfirmDeleteProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement | null>(null);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const cancelRef = useRef<HTMLButtonElement | null>(null);
  const messageId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      cancelRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function confirm() {
    const form = formRef.current;
    if (!form || pending) return;

    const formData = new FormData(form);
    startTransition(async () => {
      await action(formData);
      setOpen(false);
    });
  }

  return (
    <>
      <form
        ref={formRef}
        action={action}
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending) setOpen(true);
        }}
      >
        {children}
      </form>

      <dialog
        ref={dialogRef}
        className={styles.confirmDialog}
        aria-describedby={messageId}
        onCancel={(event) => {
          event.preventDefault();
          if (!pending) setOpen(false);
        }}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // Clicks on the backdrop (or the dialog's own padding) cancel.
          if (event.target === dialogRef.current && !pending) setOpen(false);
        }}
      >
        <p className={styles.confirmMessage} id={messageId}>
          {message}
        </p>

        <div className={styles.confirmActions}>
          <button
            ref={cancelRef}
            type="button"
            className={styles.confirmCancel}
            onClick={() => setOpen(false)}
            disabled={pending}
          >
            Cancel
          </button>
          <button
            type="button"
            className={styles.confirmConfirm}
            onClick={confirm}
            disabled={pending}
          >
            {pending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </dialog>
    </>
  );
}
