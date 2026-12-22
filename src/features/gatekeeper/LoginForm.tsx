"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";
import GatekeeperButton from "./GatekeeperButton";
import {
  gatekeeperLogin,
  type GatekeeperLoginState,
} from "./actions/auth";
import styles from "./LoginForm.module.css";

const initialState: GatekeeperLoginState = { error: null };

export default function GatekeeperLoginForm() {
  const [state, formAction, pending] = useActionState(
    gatekeeperLogin,
    initialState,
  );

  return (
    <form action={formAction} className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Email</span>
        <input
          className={styles.input}
          type="email"
          name="email"
          autoComplete="username"
          required
          autoFocus
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Password</span>
        <input
          className={styles.input}
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>

      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}

      <GatekeeperButton type="submit" size="lg" className={styles.submit} disabled={pending} withArrow={!pending}>
        {pending ? (
          <>
            <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" />
            Signing in…
          </>
        ) : (
          "Sign in to Gatekeeper"
        )}
      </GatekeeperButton>
    </form>
  );
}
