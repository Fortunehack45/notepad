"use client";

import React, { useState, useContext } from "react";
import { NoteEditor } from "@/components/note-editor";
import { NotesContext } from "@/contexts/notes-context";
import { NoteList } from "@/components/note-list";
import { BottomNav } from "@/components/bottom-nav";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { type Note } from "@/lib/types";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export default function AppLayout() {
  const notesContext = useContext(NotesContext);
  const [activeNote, setActiveNote] = useState<Note | null>(null);

  if (!notesContext) {
    return null; // Or a loading spinner
  }

  const { notes, tags, updateNote, createNote } = notesContext;

  const handleNoteSelect = (noteId: string | null) => {
    if (noteId === null) {
      setActiveNote(null);
      return;
    }
    const note = notes.find((n) => n.id === noteId);
    setActiveNote(note || null);
  };
  
  const handleNoteUpdate = (noteData: Partial<Note> & { id: string }) => {
    updateNote(noteData);
    // also update the activeNote state
    if (activeNote && activeNote.id === noteData.id) {
        setActiveNote({...activeNote, ...noteData});
    }
  }

  const handleCreateNote = () => {
    const newNoteId = createNote();
    handleNoteSelect(newNoteId);
  };
  
  return (
    <div className="flex flex-col h-screen bg-background">
      <div className="flex-1 overflow-y-auto">
        <NoteList onNoteSelect={handleNoteSelect} />
      </div>

      <Dialog open={!!activeNote} onOpenChange={(isOpen) => !isOpen && handleNoteSelect(null)}>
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
              onClose={() => handleNoteSelect(null)}
            />
          )}
        </DialogContent>
      </Dialog>
      
      <BottomNav onCreateNote={handleCreateNote} />
    </div>
  );
}
