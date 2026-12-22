"use client";

import { useActionState, useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";
import GatekeeperButton from "./GatekeeperButton";
import {
  gatekeeperGroupOptions,
  gatekeeperSexOptions,
  type GatekeeperGroup,
  type GatekeeperSex,
} from "@/lib/gatekeeper/constants";
import { lagosDateString } from "@/lib/gatekeeper/dates";
import {
  updateGatekeeperRegistrationAction,
  type GatekeeperAdminFormState,
  type GatekeeperFieldErrors,
} from "./actions/registrations";
import fieldStyles from "./RegistrationForm.module.css";
import styles from "./EditRegistrationForm.module.css";

type EditRegistrationFormProps = {
  registration: {
    id: string;
    fullName: string;
    sex: GatekeeperSex;
    group: GatekeeperGroup;
    campus: string;
    phone: string;
    email: string;
    arrivalDate: string;
  };
};

const initialState: GatekeeperAdminFormState = {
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
    <span className={fieldStyles.fieldError} role="alert">
      {message}
    </span>
  );
}

export default function EditRegistrationForm({
  registration,
}: EditRegistrationFormProps) {
  const [state, formAction, pending] = useActionState(
    updateGatekeeperRegistrationAction,
    initialState,
  );
  const arrivalRef = useRef<HTMLInputElement>(null);
  const errors = state.fieldErrors;

  useEffect(() => {
    if (arrivalRef.current) {
      arrivalRef.current.max = lagosDateString();
    }
  }, []);

  return (
    <form action={formAction} className={fieldStyles.form}>
      <input type="hidden" name="id" value={registration.id} />

      <div className={fieldStyles.field}>
        <label className={fieldStyles.label} htmlFor="edit-fullName">
          Full name
        </label>
        <input
          id="edit-fullName"
          className={fieldStyles.input}
          name="fullName"
          type="text"
          autoComplete="off"
          defaultValue={registration.fullName}
          required
          disabled={pending}
          aria-invalid={errors?.fullName ? true : undefined}
        />
        <FieldError errors={errors} name="fullName" />
      </div>

      <div className={fieldStyles.twoCols}>
        <fieldset className={fieldStyles.fieldset} disabled={pending}>
          <legend className={fieldStyles.label}>Sex</legend>
          <div className={fieldStyles.segmented}>
            {gatekeeperSexOptions.map((option) => (
              <label key={option.value} className={fieldStyles.segment}>
                <input
                  type="radio"
                  name="sex"
                  value={option.value}
                  defaultChecked={registration.sex === option.value}
                  required
                  disabled={pending}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
          <FieldError errors={errors} name="sex" />
        </fieldset>

        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="edit-group">
            Group
          </label>
          <select
            id="edit-group"
            className={fieldStyles.input}
            name="group"
            defaultValue={registration.group}
            required
            disabled={pending}
            aria-invalid={errors?.group ? true : undefined}
          >
            {gatekeeperGroupOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <FieldError errors={errors} name="group" />
        </div>
      </div>

      <div className={fieldStyles.twoCols}>
        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="edit-campus">
            Campus
          </label>
          <input
            id="edit-campus"
            className={fieldStyles.input}
            name="campus"
            type="text"
            defaultValue={registration.campus}
            required
            disabled={pending}
            aria-invalid={errors?.campus ? true : undefined}
          />
          <FieldError errors={errors} name="campus" />
        </div>

        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="edit-arrival">
            Date of arrival
          </label>
          <input
            ref={arrivalRef}
            id="edit-arrival"
            className={fieldStyles.input}
            name="arrivalDate"
            type="date"
            defaultValue={registration.arrivalDate}
            required
            disabled={pending}
            aria-invalid={errors?.arrivalDate ? true : undefined}
          />
          <FieldError errors={errors} name="arrivalDate" />
        </div>
      </div>

      <div className={fieldStyles.twoCols}>
        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="edit-phone">
            Phone number
          </label>
          <input
            id="edit-phone"
            className={fieldStyles.input}
            name="phone"
            type="tel"
            inputMode="numeric"
            pattern="0[0-9]{10}"
            maxLength={11}
            defaultValue={registration.phone}
            required
            disabled={pending}
            aria-invalid={errors?.phone ? true : undefined}
          />
          <span className={fieldStyles.hint}>
            11 digits, starting with 0. Editing this does not send an SMS
            automatically.
          </span>
          <FieldError errors={errors} name="phone" />
        </div>

        <div className={fieldStyles.field}>
          <label className={fieldStyles.label} htmlFor="edit-email">
            Email address
          </label>
          <input
            id="edit-email"
            className={fieldStyles.input}
            name="email"
            type="email"
            defaultValue={registration.email}
            required
            disabled={pending}
            aria-invalid={errors?.email ? true : undefined}
          />
          <FieldError errors={errors} name="email" />
        </div>
      </div>

      {state.status !== "idle" && state.message ? (
        <p
          className={
            state.status === "error" ? fieldStyles.formError : styles.success
          }
          role={state.status === "error" ? "alert" : "status"}
        >
          {state.message}
        </p>
      ) : null}

      <div className={styles.submitRow}>
        <GatekeeperButton type="submit" disabled={pending}>
          {pending ? (
            <>
              <LoaderCircle
                size={16}
                className={fieldStyles.spinner}
                aria-hidden="true"
              />
              Saving…
            </>
          ) : (
            "Save changes"
          )}
        </GatekeeperButton>
      </div>
    </form>
  );
}
