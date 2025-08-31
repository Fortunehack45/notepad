"use client";

import { NotesProvider } from "@/contexts/notes-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return <NotesProvider>{children}</NotesProvider>;
}
