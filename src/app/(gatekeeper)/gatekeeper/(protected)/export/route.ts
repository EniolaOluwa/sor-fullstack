import {
  gatekeeperBibleStudyGroupLabel,
  gatekeeperEmailStatusLabels,
  gatekeeperGroupLabels,
  gatekeeperSexLabels,
  gatekeeperSmsStatusLabels,
} from "@/lib/gatekeeper/constants";
import { lagosDateString } from "@/lib/gatekeeper/dates";
import { parseGatekeeperFilters } from "@/lib/gatekeeper/filters";
import {
  actorCanDeleteOrExport,
  getGatekeeperActor,
} from "@/server/gatekeeper/guards";
import {
  listGatekeeperRegistrationsForExport,
  type GatekeeperRegistration,
} from "@/server/services/gatekeeper";

function safeCell(value: string | number | null | undefined): string {
  let text = value === null || value === undefined ? "" : String(value);
  text = text.replace(/\0/g, "");

  // Neutralise spreadsheet formulas in user-controlled fields.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

/** Phone numbers get a leading tab so spreadsheet apps keep the leading zero. */
function phoneCell(phone: string): string {
  // The phone is server-validated digits; the tab is not user input and is
  // added after formula neutralisation so it is not prefixed with an apostrophe.
  const digits = phone.replace(/[^0-9]/g, "");
  return `"\t${digits}"`;
}

function buildCsv(rows: GatekeeperRegistration[]): string {
  const header = [
    "Full name",
    "Registration number",
    "Sex",
    "Group",
    "Bible study group",
    "Campus",
    "Phone",
    "Email",
    "Date of arrival",
    "SMS status",
    "SMS attempts",
    "SMS accepted at",
    "Email status",
    "Email attempts",
    "Email accepted at",
    "Registered at",
  ];

  const lines = [header.map(safeCell).join(",")];

  for (const row of rows) {
    lines.push(
      [
        safeCell(row.fullName),
        safeCell(row.registrationNumber),
        safeCell(gatekeeperSexLabels[row.sex]),
        safeCell(gatekeeperGroupLabels[row.group]),
        safeCell(
          row.bibleStudyGroup !== null
            ? gatekeeperBibleStudyGroupLabel(row.bibleStudyGroup)
            : "",
        ),
        safeCell(row.campus),
        phoneCell(row.phone),
        safeCell(row.email),
        safeCell(row.arrivalDate),
        safeCell(
          row.groupSmsStatus
            ? gatekeeperSmsStatusLabels[row.groupSmsStatus]
            : "Not sent",
        ),
        safeCell(row.groupSmsAttempts),
        safeCell(
          row.groupSmsSentAt ? row.groupSmsSentAt.toISOString() : "",
        ),
        safeCell(
          row.emailStatus
            ? gatekeeperEmailStatusLabels[row.emailStatus]
            : "Not sent",
        ),
        safeCell(row.emailAttempts),
        safeCell(row.emailSentAt ? row.emailSentAt.toISOString() : ""),
        safeCell(row.createdAt.toISOString()),
      ].join(","),
    );
  }

  return lines.join("\r\n");
}

function denied(status: number, message: string): Response {
  return new Response(message, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}

export async function GET(request: Request) {
  const actor = await getGatekeeperActor();
  if (!actor) return denied(401, "Unauthorized");
  if (!actorCanDeleteOrExport(actor)) return denied(403, "Forbidden");

  const url = new URL(request.url);
  const filters = parseGatekeeperFilters(
    Object.fromEntries(url.searchParams.entries()),
  );
  const rows = await listGatekeeperRegistrationsForExport(filters);
  const csv = `\uFEFF${buildCsv(rows)}`;

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="gatekeeper-registrations-${lagosDateString()}.csv"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow, noarchive",
    },
  });
}
