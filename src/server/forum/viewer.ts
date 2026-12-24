import "server-only";
import { getForumSession } from "./session";
import { getGatekeeperRegistrationById } from "../services/gatekeeper";

export type ForumViewer = {
  registrationId: string;
  fullName: string;
  registrationNumber: string;
};

/** The signed-in registrant, or null. Never exposes contact details. */
export async function getForumViewer(): Promise<ForumViewer | null> {
  const session = await getForumSession();
  if (!session.registrationId) return null;

  const registration = await getGatekeeperRegistrationById(
    session.registrationId,
  );
  if (!registration) return null;

  return {
    registrationId: registration.id,
    fullName: registration.fullName,
    registrationNumber: registration.registrationNumber,
  };
}

export async function signInForum(registrationId: string): Promise<void> {
  const session = await getForumSession();
  session.registrationId = registrationId;
  await session.save();
}

export async function signOutForum(): Promise<void> {
  const session = await getForumSession();
  session.destroy();
}
