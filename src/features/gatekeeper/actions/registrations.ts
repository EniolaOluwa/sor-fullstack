"use server";

import { refresh } from "next/cache";
import { after } from "next/server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { GatekeeperCardData } from "@/lib/gatekeeper/card";
import { GATEKEEPER_REGISTRATIONS_PATH } from "@/lib/gatekeeper/constants";
import { clientIpFromHeaders } from "@/server/geo";
import { buildGatekeeperCardData } from "@/server/gatekeeper/card";
import {
  actorCanDeleteOrExport,
  requireGatekeeperActor,
} from "@/server/gatekeeper/guards";
import { takeRateLimitToken } from "@/server/rate-limit";
import {
  createGatekeeperRegistration,
  deleteGatekeeperRegistration,
  getGatekeeperRegistrationById,
  updateGatekeeperRegistration,
  type GatekeeperRegistration,
} from "@/server/services/gatekeeper";
import {
  processGatekeeperEmailQueue,
  resendGatekeeperEmail,
} from "@/server/services/gatekeeper-email";
import {
  processGatekeeperGroupSmsQueue,
  resendGatekeeperGroupSms,
} from "@/server/services/gatekeeper-sms";
import {
  gatekeeperAdminUpdateSchema,
  gatekeeperRegistrationInputSchema,
  type GatekeeperRegistrationInput,
} from "@/server/validation";

export type GatekeeperFieldErrors = Partial<
  Record<keyof GatekeeperRegistrationInput, string>
>;

export type GatekeeperRegisterState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: GatekeeperFieldErrors;
  /** Present for real successful registrations; absent for honeypot decoys. */
  card?: GatekeeperCardData;
};

export type GatekeeperAdminFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors?: GatekeeperFieldErrors;
};

export type GatekeeperResendState = {
  status: "idle" | "success" | "error";
  message: string;
};

function formString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function rawGatekeeperInput(formData: FormData) {
  return {
    fullName: formString(formData, "fullName"),
    sex: formString(formData, "sex"),
    group: formString(formData, "group"),
    campus: formString(formData, "campus"),
    phone: formString(formData, "phone"),
    email: formString(formData, "email"),
    arrivalDate: formString(formData, "arrivalDate"),
  };
}

function fieldErrorsFrom(issues: { path: PropertyKey[]; message: string }[]) {
  const fieldErrors: GatekeeperFieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0] as keyof GatekeeperRegistrationInput;
    if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return fieldErrors;
}

function scheduleAssignmentMessages(
  registration: Pick<GatekeeperRegistration, "id">,
): void {
  after(async () => {
    const results = await Promise.allSettled([
      processGatekeeperGroupSmsQueue({
        limit: 1,
        registrationId: registration.id,
      }),
      processGatekeeperEmailQueue({
        limit: 1,
        registrationId: registration.id,
      }),
    ]);
    for (const result of results) {
      if (result.status === "rejected") {
        console.error(
          "Gatekeeper assignment message failed to record its result.",
          result.reason instanceof Error ? result.reason.message : "",
        );
      }
    }
  });
}

/**
 * Public registration writer. Intentionally unauthenticated: guarded by
 * honeypot, timing trap, IP rate limiting and the shared Zod contract.
 */
export async function registerGatekeeperAction(
  _prevState: GatekeeperRegisterState,
  formData: FormData,
): Promise<GatekeeperRegisterState> {
  // Honeypot — bots get a plausible success without creating anything.
  if (formString(formData, "website").trim() !== "") {
    return { status: "success", message: "Registration received." };
  }

  const startedAt = Number(formString(formData, "startedAt"));
  if (
    Number.isFinite(startedAt) &&
    startedAt > 0 &&
    Date.now() - startedAt < 1000
  ) {
    return {
      status: "error",
      message: "Please take a moment and try again.",
    };
  }

  const parsed = gatekeeperRegistrationInputSchema.safeParse(
    rawGatekeeperInput(formData),
  );
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }

  // Campus Wi-Fi often NATs everyone through one IP, so keep the hourly cap
  // generous while still stopping single-source floods.
  const ip = clientIpFromHeaders(await headers()) ?? "unknown";
  if (!takeRateLimitToken(`gatekeeper:register:${ip}`, 120, 60 * 60 * 1000)) {
    return {
      status: "error",
      message:
        "Too many registrations from this connection. Please see a gatekeeper for help.",
    };
  }

  try {
    const result = await createGatekeeperRegistration(parsed.data);
    if (!result.ok) {
      return {
        status: "error",
        message: "Please correct the highlighted fields.",
        fieldErrors: {
          phone:
            "This phone number is already registered. Please see a gatekeeper if you need help.",
        },
      };
    }

    const { registration } = result;
    if (
      registration.groupSmsStatus === "pending" ||
      registration.emailStatus === "pending"
    ) {
      scheduleAssignmentMessages(registration);
    }

    const card = await buildGatekeeperCardData(registration);
    return {
      status: "success",
      message:
        "Registration complete. Your Bible study group has been assigned and your ID card is ready.",
      card,
    };
  } catch (error) {
    console.error(
      "Gatekeeper registration failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      status: "error",
      message: "Something went wrong on our end. Please try again.",
    };
  }
}

export async function updateGatekeeperRegistrationAction(
  _prevState: GatekeeperAdminFormState,
  formData: FormData,
): Promise<GatekeeperAdminFormState> {
  let actor;
  try {
    actor = await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again.",
    };
  }
  void actor;

  const id = formString(formData, "id");
  const parsed = gatekeeperAdminUpdateSchema.safeParse(
    rawGatekeeperInput(formData),
  );
  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: fieldErrorsFrom(parsed.error.issues),
    };
  }

  try {
    const result = await updateGatekeeperRegistration(id, parsed.data);
    if (!result.ok) {
      if (result.reason === "phone_exists") {
        return {
          status: "error",
          message: "Please correct the highlighted fields.",
          fieldErrors: {
            phone: "Another registration already uses this phone number.",
          },
        };
      }
      return { status: "error", message: "Registration not found." };
    }

    refresh();
    return { status: "success", message: "Registration updated." };
  } catch (error) {
    console.error(
      "Gatekeeper update failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      status: "error",
      message: "Could not update the registration. Please try again.",
    };
  }
}

export async function deleteGatekeeperRegistrationAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireGatekeeperActor();
  if (!actorCanDeleteOrExport(actor)) {
    throw new Error("Forbidden");
  }

  const id = formString(formData, "id");
  await deleteGatekeeperRegistration(id);
  redirect(GATEKEEPER_REGISTRATIONS_PATH);
}

export async function resendGatekeeperWelcomeSmsAction(
  _prevState: GatekeeperResendState,
  formData: FormData,
): Promise<GatekeeperResendState> {
  let actor;
  try {
    actor = await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again.",
    };
  }
  void actor;

  const id = formString(formData, "id");
  const registration = await getGatekeeperRegistrationById(id);
  if (!registration) {
    return { status: "error", message: "Registration not found." };
  }

  if (
    (registration.groupSmsStatus === "pending" ||
      registration.groupSmsStatus === "sending") &&
    Date.now() - registration.updatedAt.getTime() < 2 * 60 * 1000
  ) {
    return {
      status: "error",
      message: "An SMS is already being sent for this registration.",
    };
  }

  if (
    registration.groupSmsSentAt &&
    Date.now() - registration.groupSmsSentAt.getTime() < 60 * 1000
  ) {
    return {
      status: "error",
      message: "Please wait a minute before resending the SMS.",
    };
  }

  if (
    !takeRateLimitToken(`gatekeeper:sms:${registration.id}`, 3, 10 * 60 * 1000)
  ) {
    return {
      status: "error",
      message: "Too many resend attempts. Try again in a few minutes.",
    };
  }

  const status = await resendGatekeeperGroupSms(registration.id);
  refresh();

  switch (status) {
    case "accepted":
      return { status: "success", message: "SMS sent to KudiSMS." };
    case "not_configured":
      return {
        status: "error",
        message:
          "KudiSMS or the programme link is not configured, so no SMS was sent.",
      };
    case "failed":
      return {
        status: "error",
        message: "KudiSMS did not accept the message. Check the status below.",
      };
    default:
      return {
        status: "error",
        message: "The SMS is still pending. Check again shortly.",
      };
  }
}

export async function resendGatekeeperEmailAction(
  _prevState: GatekeeperResendState,
  formData: FormData,
): Promise<GatekeeperResendState> {
  let actor;
  try {
    actor = await requireGatekeeperActor();
  } catch {
    return {
      status: "error",
      message: "Your session has expired. Sign in again.",
    };
  }
  void actor;

  const id = formString(formData, "id");
  const registration = await getGatekeeperRegistrationById(id);
  if (!registration) {
    return { status: "error", message: "Registration not found." };
  }

  if (
    (registration.emailStatus === "pending" ||
      registration.emailStatus === "sending") &&
    Date.now() - registration.updatedAt.getTime() < 2 * 60 * 1000
  ) {
    return {
      status: "error",
      message: "An email is already being sent for this registration.",
    };
  }

  if (
    registration.emailSentAt &&
    Date.now() - registration.emailSentAt.getTime() < 60 * 1000
  ) {
    return {
      status: "error",
      message: "Please wait a minute before resending the email.",
    };
  }

  if (
    !takeRateLimitToken(`gatekeeper:email:${registration.id}`, 3, 10 * 60 * 1000)
  ) {
    return {
      status: "error",
      message: "Too many resend attempts. Try again in a few minutes.",
    };
  }

  const status = await resendGatekeeperEmail(registration.id);
  refresh();

  switch (status) {
    case "accepted":
      return { status: "success", message: "Email sent to Resend." };
    case "not_configured":
      return {
        status: "error",
        message:
          "Resend or the programme link is not configured, so no email was sent.",
      };
    case "failed":
      return {
        status: "error",
        message: "Resend did not accept the email. Check the status below.",
      };
    default:
      return {
        status: "error",
        message: "The email is still pending. Check again shortly.",
      };
  }
}

