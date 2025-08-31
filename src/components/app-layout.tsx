"use client";

import React, { useState, useContext, useEffect } from "react";
import { NoteEditor } from "@/components/note-editor";
import { NotesContext } from "@/contexts/notes-context";
import { NoteList } from "@/components/note-list";
import { FolderList } from "@/components/folder-list";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { type Note } from "@/lib/types";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset, SidebarContent } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AppLayout() {
  const notesContext = useContext(NotesContext);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [isNoteEditorOpen, setNoteEditorOpen] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    setNoteEditorOpen(!!activeNote);
  }, [activeNote]);

  const handleNoteSelect = (noteId: string | null) => {
    if (noteId === null) {
      setActiveNote(null);
      return;
    }
    const note = notesContext?.notes.find((n) => n.id === noteId);
    setActiveNote(note || null);
  };

  const handleNoteUpdate = (noteData: Partial<Note> & { id: string }) => {
    notesContext?.updateNote(noteData);
    if (activeNote && activeNote.id === noteData.id) {
      setActiveNote({ ...activeNote, ...noteData });
    }
  };

  const handleCreateNote = () => {
    const newNoteId = notesContext?.createNote();
    if (newNoteId) {
      handleNoteSelect(newNoteId);
    }
  };

  const handleCloseEditor = () => {
    setActiveNote(null);
  };

  if (!notesContext) {
    return null; // Or a loading spinner
  }
  
  const { tags } = notesContext;

  return (
    <SidebarProvider>
      <Sidebar side="left" variant="sidebar" collapsible="offcanvas">
        <SidebarContent>
          <FolderList />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-screen">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger />
            <h1 className="text-xl font-semibold">Notes</h1>
            <Button size="icon" variant="ghost" onClick={handleCreateNote}>
              <Plus />
            </Button>
          </header>
          <main className="flex-1 overflow-y-auto">
            <NoteList onNoteSelect={handleNoteSelect} />
          </main>

          <Dialog open={isNoteEditorOpen} onOpenChange={setNoteEditorOpen}>
            <DialogContent className="w-full h-full max-w-none sm:max-w-none sm:h-full flex flex-col p-0 gap-0 border-0">
              <VisuallyHidden>
                <DialogTitle>Edit Note</DialogTitle>
              </VisuallyHidden>
              {activeNote && (
                <NoteEditor
                  key={activeNote.id}
                  note={activeNote}
                  onUpdate={handleNoteUpdate}
                  allTags={tags}
                  onClose={handleCloseEditor}
                />
              )}
            </DialogContent>
          </Dialog>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
