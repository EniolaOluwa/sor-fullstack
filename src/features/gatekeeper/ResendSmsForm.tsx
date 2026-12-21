"use client";

import { useActionState } from "react";
import { LoaderCircle, Send } from "lucide-react";
import GatekeeperButton from "./GatekeeperButton";
import {
  resendGatekeeperWelcomeSmsAction,
  type GatekeeperResendState,
} from "./actions/registrations";
import styles from "./ResendSmsForm.module.css";

const initialState: GatekeeperResendState = {
  status: "idle",
  message: "",
};

export default function ResendSmsForm({ id }: { id: string }) {
  const [state, formAction, pending] = useActionState(
    resendGatekeeperWelcomeSmsAction,
    initialState,
  );

  return (
    <form action={formAction} className={styles.form}>
      <input type="hidden" name="id" value={id} />
      <GatekeeperButton type="submit" variant="secondary" size="sm" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle size={15} className={styles.spinner} aria-hidden="true" />
            Sending…
          </>
        ) : (
          <>
            <Send size={15} strokeWidth={2.1} aria-hidden="true" />
            Resend welcome SMS
          </>
        )}
      </GatekeeperButton>
      {state.status !== "idle" && state.message ? (
        <p
          className={
            state.status === "error" ? styles.error : styles.success
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
