import type { Metadata } from "next";
import { connection } from "next/server";
import ProgramsManager from "@/features/testimony/ProgramsManager";
import admin from "@/features/testimony/admin.module.css";
import { listTestimonyProgramsFresh } from "@/server/services/testimony-programs";

export const metadata: Metadata = {
  title: "Programs — Testimony Admin",
};

export default async function TestimonyProgramsPage() {
  await connection();

  const programs = await listTestimonyProgramsFresh();
  const activeCount = programs.filter((program) => program.isActive).length;

  return (
    <div className={admin.page}>
      <header className={admin.header}>
        <div>
          <h1 className={admin.title}>Programs</h1>
          <p className={admin.subtitle}>
            {programs.length} program{programs.length === 1 ? "" : "s"} ·{" "}
            {activeCount} active — everyone chooses one when sharing a testimony.
          </p>
        </div>
      </header>

      <ProgramsManager programs={programs} />
    </div>
  );
}