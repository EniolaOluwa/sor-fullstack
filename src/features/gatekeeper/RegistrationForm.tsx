"use client";

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { LoaderCircle } from "lucide-react";
import GatekeeperButton from "./GatekeeperButton";
import {
  GATEKEEPER_ARRIVAL_START_DATE,
  gatekeeperGroupOptions,
  gatekeeperSexOptions,
} from "@/lib/gatekeeper/constants";
import { lagosDateString } from "@/lib/gatekeeper/dates";
import {
  registerGatekeeperAction,
  type GatekeeperFieldErrors,
  type GatekeeperRegisterState,
} from "./actions/registrations";
import RegistrationSuccess from "./RegistrationSuccess";
import styles from "./RegistrationForm.module.css";

const initialState: GatekeeperRegisterState = {
  status: "idle",
  message: "",
};

function FieldError({
  errors,
  name,
}: {
  errors?: GatekeeperFieldErrors;
  name: keyof GatekeeperFieldErrors;
}) {
  const message = errors?.[name];
  if (!message) return null;
  return (
    <span className={styles.fieldError} role="alert">
      {message}
    </span>
  );
}

export default function RegistrationForm() {
  const [state, setState] = useState<GatekeeperRegisterState>(initialState);
  const [pending, startTransition] = useTransition();
  const startedAtRef = useRef<HTMLInputElement>(null);
  const arrivalRef = useRef<HTMLInputElement>(null);

  // Stamp the timing trap on mount and whenever the form returns after a
  // successful registration. Kept in the DOM only, so SSR markup stays empty.
  useEffect(() => {
    if (state.status !== "success" && startedAtRef.current) {
      startedAtRef.current.value = String(Date.now());
    }
    if (arrivalRef.current) {
      arrivalRef.current.max = lagosDateString();
    }
  }, [state.status]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const previousState = state;

    startTransition(async () => {
      const result = await registerGatekeeperAction(previousState, formData);
      setState(result);
      if (result.status === "success") {
        form.reset();
      }
    });
  };

  if (state.status === "success" && state.card) {
    return (
      <RegistrationSuccess
        card={state.card}
        onRegisterAnother={() => setState(initialState)}
      />
    );
  }

  if (state.status === "success") {
    return (
      <section className={styles.fallback} aria-live="polite">
        <p className={styles.fallbackText}>{state.message}</p>
        <GatekeeperButton
          type="button"
          variant="secondary"
          onClick={() => setState(initialState)}
        >
          Register another person
        </GatekeeperButton>
      </section>
    );
  }

  const errors = state.fieldErrors;

  return (
    <section className={styles.card} aria-labelledby="registration-heading">
      <div className={styles.cardHead}>
        <p className={styles.cardKicker}>Retreat registration</p>
        <h2 id="registration-heading" className={styles.cardTitle}>
          Participant registration
        </h2>
        <p className={styles.cardHint}>
          Every field is required. Your ID card is generated immediately after
          registration.
        </p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="gk-name">
            Full name
          </label>
          <input
            id="gk-name"
            className={styles.input}
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="As it should appear on your ID card"
            required
            disabled={pending}
            aria-invalid={errors?.fullName ? true : undefined}
          />
          <FieldError errors={errors} name="fullName" />
        </div>

        <fieldset className={styles.fieldset} disabled={pending}>
          <legend className={styles.label}>Sex</legend>
          <div className={styles.segmented}>
            {gatekeeperSexOptions.map((option) => (
              <label key={option.value} className={styles.segment}>
                <input
                  type="radio"
                  name="sex"
                  value={option.value}
                  required
                  disabled={pending}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <FieldError errors={errors} name="sex" />
        </fieldset>

        <div className={styles.twoCols}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="gk-group">
              Group
            </label>
            <select
              id="gk-group"
              className={styles.input}
              name="group"
              defaultValue=""
              required
              disabled={pending}
              aria-invalid={errors?.group ? true : undefined}
            >
              <option value="" disabled>
                Select your group
              </option>
              {gatekeeperGroupOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <FieldError errors={errors} name="group" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="gk-campus">
              Campus
            </label>
            <input
              id="gk-campus"
              className={styles.input}
              name="campus"
              type="text"
              autoComplete="organization"
              placeholder="Your campus"
              required
              disabled={pending}
              aria-invalid={errors?.campus ? true : undefined}
            />
            <FieldError errors={errors} name="campus" />
          </div>
        </div>

        <div className={styles.twoCols}>
          <div className={styles.field}>
            <label className={styles.label} htmlFor="gk-phone">
              Phone number
            </label>
            <input
              id="gk-phone"
              className={styles.input}
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              pattern="0[0-9]{10}"
              maxLength={11}
              placeholder="08031234567"
              required
              disabled={pending}
              aria-invalid={errors?.phone ? true : undefined}
              aria-describedby="gk-phone-hint"
            />
            <span id="gk-phone-hint" className={styles.hint}>
              11 digits, starting with 0. Your registration SMS goes here.
            </span>
            <FieldError errors={errors} name="phone" />
          </div>

          <div className={styles.field}>
            <label className={styles.label} htmlFor="gk-email">
              Email address
            </label>
            <input
              id="gk-email"
              className={styles.input}
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              disabled={pending}
              aria-invalid={errors?.email ? true : undefined}
            />
            <FieldError errors={errors} name="email" />
          </div>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="gk-arrival">
            Date of arrival
          </label>
          <input
            ref={arrivalRef}
            id="gk-arrival"
            className={styles.input}
            name="arrivalDate"
            type="date"
            min={GATEKEEPER_ARRIVAL_START_DATE}
            required
            disabled={pending}
            aria-invalid={errors?.arrivalDate ? true : undefined}
            aria-describedby="gk-arrival-hint"
          />
          <span id="gk-arrival-hint" className={styles.hint}>
            The first day you arrived at the retreat — 24 December 2026 or
            later, up to today.
          </span>
          <FieldError errors={errors} name="arrivalDate" />
        </div>

        <div className={styles.trap} aria-hidden="true">
          <label htmlFor="gk-website">Leave this field empty</label>
          <input
            id="gk-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <input ref={startedAtRef} type="hidden" name="startedAt" defaultValue="" />

        {state.status === "error" && state.message ? (
          <p className={styles.formError} role="alert">
            {state.message}
          </p>
        ) : null}

        <GatekeeperButton type="submit" size="lg" className={styles.submit} disabled={pending} withArrow={!pending}>
          {pending ? (
            <>
              <LoaderCircle size={18} className={styles.spinner} aria-hidden="true" />
              Registering…
            </>
          ) : (
            "Register & generate ID card"
          )}
        </GatekeeperButton>

        <p className={styles.privacy}>
          Your details are used only for retreat registration, your ID card and
          your registration SMS.
        </p>
      </form>
    </section>
  );
}
