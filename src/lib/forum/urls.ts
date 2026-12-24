import { publicAppUrl } from "@/lib/urls";
import { FORUM_BASE_PATH } from "./constants";

export function forumPath(subpath = ""): string {
  const clean = subpath.replace(/^\/+/, "");
  return clean ? `${FORUM_BASE_PATH}/${clean}` : FORUM_BASE_PATH;
}

export function forumJoinPath(token?: string): string {
  if (!token) return forumPath("join");
  return `${forumPath("join")}?token=${encodeURIComponent(token)}`;
}

export function forumJoinUrl(token?: string): string {
  return `${publicAppUrl()}${forumJoinPath(token)}`;
}

export function forumThreadPath(threadId: string): string {
  return forumPath(`thread/${encodeURIComponent(threadId)}`);
}

export function forumTopicPath(slug: string): string {
  return forumPath(`topic/${encodeURIComponent(slug)}`);
}
