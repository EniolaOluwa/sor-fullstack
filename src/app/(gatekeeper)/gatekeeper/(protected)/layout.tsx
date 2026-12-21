import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import GatekeeperShell from "@/features/gatekeeper/GatekeeperShell";
import {
  GATEKEEPER_LOGIN_PATH,
  GATEKEEPER_MANIFEST_PATH,
} from "@/lib/gatekeeper/constants";
import { getGatekeeperActor } from "@/server/gatekeeper/guards";

export const metadata: Metadata = {
  manifest: GATEKEEPER_MANIFEST_PATH,
  appleWebApp: {
    capable: true,
    title: "Gatekeeper",
    statusBarStyle: "black-translucent",
  },
};

export const instant = false;

export default async function GatekeeperProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const actor = await getGatekeeperActor();
  if (!actor) redirect(GATEKEEPER_LOGIN_PATH);

  return (
    <GatekeeperShell
      actor={{ name: actor.name, email: actor.email, role: actor.role }}
    >
      {children}
    </GatekeeperShell>
  );
}
