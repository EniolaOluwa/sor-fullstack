import { publicAppUrl } from "@/lib/urls";
import {
  GATEKEEPER_BASE_PATH,
  GATEKEEPER_REGISTER_PATH,
} from "./constants";

export function gatekeeperCardPath(token: string): string {
  return `${GATEKEEPER_BASE_PATH}/card/${encodeURIComponent(token)}`;
}

export function gatekeeperVerifyPath(token: string): string {
  return `${GATEKEEPER_BASE_PATH}/verify/${encodeURIComponent(token)}`;
}

export function gatekeeperCardUrl(token: string): string {
  return `${publicAppUrl()}${gatekeeperCardPath(token)}`;
}

export function gatekeeperVerifyUrl(token: string): string {
  return `${publicAppUrl()}${gatekeeperVerifyPath(token)}`;
}

export function gatekeeperRegisterUrl(): string {
  return `${publicAppUrl()}${GATEKEEPER_REGISTER_PATH}`;
}
