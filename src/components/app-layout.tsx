"use client";

import React, { useState, useContext, useEffect } from "react";
import { NoteEditor } from "@/components/note-editor";
import { NotesContext } from "@/contexts/notes-context";
import { NoteList } from "@/components/note-list";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { type Note } from "@/lib/types";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";

export default function AppLayout() {
  const notesContext = useContext(NotesContext);
  const [activeNote, setActiveNote] = useState<Note | null>(null);
  const [isNoteEditorOpen, setNoteEditorOpen] = useState(false);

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
    <>
      <div className="flex flex-col h-screen">
        <main className="flex-1 overflow-y-auto">
          <NoteList onNoteSelect={handleNoteSelect} onCreateNote={handleCreateNote} />
        </main>
      </div>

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
    </>
  );
}
