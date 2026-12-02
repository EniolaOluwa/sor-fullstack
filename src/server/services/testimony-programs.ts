import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { and, asc, count, desc, eq, ne } from "drizzle-orm";
import { db } from "../db/client";
import {
  testimonies,
  testimonyPrograms,
  type TestimonyProgram,
} from "../db/schema";

/**
 * Programs for the standalone Testimony product. The public dropdown reads the
 * cached `listActiveTestimonyPrograms`; the admin manages the list from its
 * Programs page and every mutation revalidates the public list.
 */

export const TESTIMONY_PROGRAMS_TAG = "testimony-programs";

export type TestimonyProgramWithCount = TestimonyProgram & {
  testimonyCount: number;
};

export type ProgramMutationResult =
  | { ok: true }
  | { ok: false; error: string };

export async function listActiveTestimonyPrograms(): Promise<
  TestimonyProgram[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag(TESTIMONY_PROGRAMS_TAG);

  return db
    .select()
    .from(testimonyPrograms)
    .where(eq(testimonyPrograms.isActive, true))
    .orderBy(asc(testimonyPrograms.name));
}

export async function listTestimonyProgramsFresh(): Promise<
  TestimonyProgramWithCount[]
> {
  const rows = await db
    .select({ program: testimonyPrograms, testimonyCount: count(testimonies.id) })
    .from(testimonyPrograms)
    .leftJoin(testimonies, eq(testimonies.programId, testimonyPrograms.id))
    .groupBy(testimonyPrograms.id)
    .orderBy(desc(testimonyPrograms.isActive), asc(testimonyPrograms.name));

  return rows.map((row) => ({
    ...row.program,
    testimonyCount: Number(row.testimonyCount),
  }));
}

export async function getActiveTestimonyProgramById(
  id: string,
): Promise<TestimonyProgram | null> {
  const [row] = await db
    .select()
    .from(testimonyPrograms)
    .where(eq(testimonyPrograms.id, id))
    .limit(1);

  return row?.isActive ? row : null;
}

export async function createTestimonyProgram(
  name: string,
): Promise<ProgramMutationResult> {
  const [row] = await db
    .insert(testimonyPrograms)
    .values({ name })
    .onConflictDoNothing({ target: testimonyPrograms.name })
    .returning();

  if (!row) {
    return { ok: false, error: "A program with that name already exists." };
  }

  revalidateTag(TESTIMONY_PROGRAMS_TAG, "max");
  return { ok: true };
}

export async function renameTestimonyProgram(
  id: string,
  name: string,
): Promise<ProgramMutationResult> {
  const [conflict] = await db
    .select({ id: testimonyPrograms.id })
    .from(testimonyPrograms)
    .where(
      and(eq(testimonyPrograms.name, name), ne(testimonyPrograms.id, id)),
    )
    .limit(1);

  if (conflict) {
    return { ok: false, error: "A program with that name already exists." };
  }

  const [row] = await db
    .update(testimonyPrograms)
    .set({ name })
    .where(eq(testimonyPrograms.id, id))
    .returning();

  if (!row) return { ok: false, error: "Program not found." };

  revalidateTag(TESTIMONY_PROGRAMS_TAG, "max");
  return { ok: true };
}

export async function setTestimonyProgramActive(
  id: string,
  isActive: boolean,
): Promise<void> {
  await db
    .update(testimonyPrograms)
    .set({ isActive })
    .where(eq(testimonyPrograms.id, id));

  revalidateTag(TESTIMONY_PROGRAMS_TAG, "max");
}

/**
 * Deletes a program only when no testimonies reference it. The admin UI hides
 * the delete affordance for programs in use; this is the enforcing guard.
 */
export async function deleteTestimonyProgram(id: string): Promise<boolean> {
  const [row] = await db
    .select({ value: count() })
    .from(testimonies)
    .where(eq(testimonies.programId, id));

  if (Number(row?.value ?? 0) > 0) return false;

  await db
    .delete(testimonyPrograms)
    .where(eq(testimonyPrograms.id, id));

  revalidateTag(TESTIMONY_PROGRAMS_TAG, "max");
  return true;
}