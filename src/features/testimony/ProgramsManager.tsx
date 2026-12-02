"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import ConfirmForm from "@/components/ui/ConfirmForm";
import {
  deleteTestimonyProgramAction,
  saveTestimonyProgramAction,
  toggleTestimonyProgramAction,
} from "./actions";
import admin from "./admin.module.css";

type ProgramRow = {
  id: string;
  name: string;
  isActive: boolean;
  testimonyCount: number;
};

type FormState = {
  error: string | null;
  ok: boolean;
};

const INITIAL_STATE: FormState = { error: null, ok: false };

export default function ProgramsManager({
  programs,
}: {
  programs: ProgramRow[];
}) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className={admin.card}>
      <p className={admin.cardLabel}>Programs</p>

      <AddProgramForm />

      {programs.length === 0 ? (
        <p className={admin.meta}>
          No programs yet — add one above so the public form can open.
        </p>
      ) : (
        <ul className={admin.programList}>
          {programs.map((program) => (
            <li key={program.id} className={admin.programRow}>
              {editingId === program.id ? (
                <RenameForm
                  program={program}
                  onDone={() => setEditingId(null)}
                />
              ) : (
                <>
                  <div>
                    <span className={admin.programName}>{program.name}</span>
                    <span className={admin.programMeta}>
                      {program.testimonyCount} testimonies ·{" "}
                      {program.isActive ? "Active" : "Hidden"}
                    </span>
                  </div>

                  <div className={admin.programActions}>
                    <button
                      type="button"
                      className={admin.linkButton}
                      onClick={() => setEditingId(program.id)}
                    >
                      Edit
                    </button>

                    <form action={toggleTestimonyProgramAction}>
                      <input type="hidden" name="id" value={program.id} />
                      <input
                        type="hidden"
                        name="nextIsActive"
                        value={String(!program.isActive)}
                      />
                      <button type="submit" className={admin.linkButton}>
                        {program.isActive ? "Hide" : "Show"}
                      </button>
                    </form>

                    {program.testimonyCount === 0 && (
                      <ConfirmForm
                        action={deleteTestimonyProgramAction}
                        message={`Delete "${program.name}"?`}
                      >
                        <input type="hidden" name="id" value={program.id} />
                        <button type="submit" className={admin.dangerLink}>
                          Delete
                        </button>
                      </ConfirmForm>
                    )}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function AddProgramForm() {
  const [state, formAction, pending] = useActionState(
    saveTestimonyProgramAction,
    INITIAL_STATE,
  );
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state.ok && inputRef.current) {
      inputRef.current.value = "";
    }
  }, [state.ok]);

  return (
    <form action={formAction} className={admin.programFormColumn}>
      <div className={admin.programForm}>
        <input
          ref={inputRef}
          className={admin.input}
          type="text"
          name="name"
          maxLength={80}
          placeholder="e.g. Sunday Service"
          required
          disabled={pending}
        />
        <button type="submit" className={admin.addButton} disabled={pending}>
          {pending ? "Adding…" : "Add"}
        </button>
      </div>
      {state.error && <p className={admin.formError}>{state.error}</p>}
    </form>
  );
}

function RenameForm({
  program,
  onDone,
}: {
  program: ProgramRow;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    saveTestimonyProgramAction,
    INITIAL_STATE,
  );

  useEffect(() => {
    if (state.ok) onDone();
  }, [state.ok, onDone]);

  return (
    <form action={formAction} className={admin.editForm}>
      <input type="hidden" name="id" value={program.id} />
      <div className={admin.editRow}>
        <input
          className={admin.input}
          type="text"
          name="name"
          defaultValue={program.name}
          maxLength={80}
          required
          disabled={pending}
          autoFocus
        />
        <button type="submit" className={admin.applyButton} disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          className={admin.linkButton}
          onClick={onDone}
          disabled={pending}
        >
          Cancel
        </button>
      </div>
      {state.error && <p className={admin.formError}>{state.error}</p>}
    </form>
  );
}