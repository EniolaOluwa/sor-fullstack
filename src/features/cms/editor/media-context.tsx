"use client";

import { createContext, useContext } from "react";
import type { WebsiteMediaItem } from "@/lib/website/media";

export type EditorMediaContextValue = {
  media: WebsiteMediaItem[];
  onMediaCreated: (item: WebsiteMediaItem) => void;
};

export const EditorMediaContext =
  createContext<EditorMediaContextValue | null>(null);

export function useEditorMedia(): EditorMediaContextValue {
  const context = useContext(EditorMediaContext);
  if (!context) {
    throw new Error("EditorMediaContext is missing.");
  }
  return context;
}
