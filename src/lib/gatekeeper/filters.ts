import {
  gatekeeperEmailStatusValues,
  gatekeeperGroupValues,
  gatekeeperSexValues,
  gatekeeperSmsStatusValues,
  GATEKEEPER_PAGE_SIZE,
  type GatekeeperEmailStatus,
  type GatekeeperGroup,
  type GatekeeperSex,
  type GatekeeperSmsStatus,
} from "./constants";
import { isValidDateOnly } from "./dates";

export type GatekeeperListFilters = {
  q: string;
  group: GatekeeperGroup | "";
  sex: GatekeeperSex | "";
  arrivalDate: string;
  smsStatus: GatekeeperSmsStatus | "";
  emailStatus: GatekeeperEmailStatus | "";
  page: number;
};

export const EMPTY_GATEKEEPER_FILTERS: GatekeeperListFilters = {
  q: "",
  group: "",
  sex: "",
  arrivalDate: "",
  smsStatus: "",
  emailStatus: "",
  page: 1,
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function oneOf<T extends string>(
  value: string,
  allowed: readonly T[],
): T | "" {
  return (allowed as readonly string[]).includes(value) ? (value as T) : "";
}

export function parseGatekeeperFilters(params: RawParams): GatekeeperListFilters {
  const pageRaw = Number.parseInt(first(params.page), 10);

  return {
    q: first(params.q).slice(0, 100),
    group: oneOf(first(params.group), gatekeeperGroupValues),
    sex: oneOf(first(params.sex), gatekeeperSexValues),
    arrivalDate: isValidDateOnly(first(params.arrivalDate))
      ? first(params.arrivalDate)
      : "",
    smsStatus: oneOf(first(params.smsStatus), gatekeeperSmsStatusValues),
    emailStatus: oneOf(first(params.emailStatus), gatekeeperEmailStatusValues),
    page: Number.isFinite(pageRaw) && pageRaw > 0 ? pageRaw : 1,
  };
}

export function gatekeeperFilterQuery(
  filters: GatekeeperListFilters,
  overrides: Partial<GatekeeperListFilters> = {},
): string {
  const merged = { ...filters, ...overrides };
  const params = new URLSearchParams();

  if (merged.q) params.set("q", merged.q);
  if (merged.group) params.set("group", merged.group);
  if (merged.sex) params.set("sex", merged.sex);
  if (merged.arrivalDate) params.set("arrivalDate", merged.arrivalDate);
  if (merged.smsStatus) params.set("smsStatus", merged.smsStatus);
  if (merged.emailStatus) params.set("emailStatus", merged.emailStatus);
  if (merged.page > 1) params.set("page", String(merged.page));

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function hasActiveGatekeeperFilters(
  filters: GatekeeperListFilters,
): boolean {
  return Boolean(
    filters.q ||
      filters.group ||
      filters.sex ||
      filters.arrivalDate ||
      filters.smsStatus ||
      filters.emailStatus,
  );
}

export { GATEKEEPER_PAGE_SIZE };
