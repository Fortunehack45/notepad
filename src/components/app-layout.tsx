"use client";

import React, { useState, useContext, useEffect } from "react";
import {
  Sidebar,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { NoteListSidebar } from "@/components/note-list-sidebar";
import { NoteEditor } from "@/components/note-editor";
import { EmptyState } from "@/components/empty-state";
import { NotesContext } from "@/contexts/notes-context";
import { useIsMobile } from "@/hooks/use-mobile";
import { NoteFlowLogo } from "./icons";

export default function AppLayout() {
  const notesContext = useContext(NotesContext);
  const isMobile = useIsMobile();

  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  
  useEffect(() => {
    if (notesContext?.notes && notesContext.notes.length > 0 && !activeNoteId) {
      const pinnedNote = notesContext.notes.find(n => n.isPinned);
      if (pinnedNote) {
        setActiveNoteId(pinnedNote.id);
      } else {
        setActiveNoteId(notesContext.notes[0].id);
      }
    }
    if (notesContext?.notes && notesContext.notes.length === 0) {
      setActiveNoteId(null);
    }
  }, [notesContext?.notes, activeNoteId]);

  if (!notesContext) {
    return null; // Or a loading spinner
  }

  const { notes, folders, tags, updateNote } = notesContext;
  const activeNote = notes.find((note) => note.id === activeNoteId) || null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar
          variant="sidebar"
          collapsible={isMobile ? "offcanvas" : "icon"}
          className="group-data-[collapsible=icon]:border-r"
        >
          <NoteListSidebar
            activeNoteId={activeNoteId}
            setActiveNoteId={setActiveNoteId}
          />
        </Sidebar>
        <SidebarInset className="flex flex-col">
          <SidebarHeader className="h-14 flex items-center p-2 border-b md:hidden">
            <SidebarTrigger />
            <div className="flex-1 flex justify-center">
              <NoteFlowLogo className="h-6" />
            </div>
          </SidebarHeader>

          {activeNote ? (
            <NoteEditor
              key={activeNote.id}
              note={activeNote}
              onUpdate={updateNote}
              allTags={tags}
            />
          ) : (
            <EmptyState
              title="No note selected"
              description="Create a new note or select one from the list to start editing."
            />
          )}
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
