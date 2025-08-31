
"use client";

import React, { createContext, useState, useEffect, ReactNode } from "react";
import { type Note, type Folder, type Tag } from "@/lib/types";
import { DEFAULT_NOTES, DEFAULT_FOLDERS, DEFAULT_TAGS } from "@/lib/data";

interface NotesContextType {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  createNote: (noteData?: Partial<Note>) => string;
  updateNote: (noteData: Partial<Note> & { id: string }) => void;
  deleteNote: (noteId: string) => void;
  createFolder: (folderData?: Partial<Folder>) => void;
  // ... other actions
}

export const NotesContext = createContext<NotesContextType | null>(null);

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => initialValue);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      } else {
        window.localStorage.setItem(key, JSON.stringify(initialValue));
        setStoredValue(initialValue);
      }
    } catch (error) {
      console.error(error);
      setStoredValue(initialValue);
    }
  }, [key, initialValue, isMounted]);


  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    if(!isMounted) return;
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};


export const NotesProvider = ({ children }: { children: ReactNode }) => {
  const [notes, setNotes] = useLocalStorage<Note[]>("notes", DEFAULT_NOTES);
  const [folders, setFolders] = useLocalStorage<Folder[]>("folders", DEFAULT_FOLDERS);
  const [tags, setTags] = useLocalStorage<Tag[]>("tags", DEFAULT_TAGS);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const createNote = (noteData: Partial<Note> = {}): string => {
    const newNote: Note = {
      id: crypto.randomUUID(),
      title: "Untitled Note",
      content: "",
      tags: [],
      folderId: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      isPinned: false,
      isArchived: false,
      isLocked: false,
      ...noteData,
    };
    setNotes((prevNotes) => [newNote, ...prevNotes]);
    return newNote.id;
  };

  const updateNote = (noteData: Partial<Note> & { id: string }) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === noteData.id ? { ...note, ...noteData, updatedAt: Date.now() } : note
      )
    );
  };

  const deleteNote = (noteId: string) => {
    const noteToDelete = notes.find(note => note.id === noteId);
    if(noteToDelete) {
        if(noteToDelete.isArchived) {
            // Permanently delete
            setNotes(prevNotes => prevNotes.filter(note => note.id !== noteId));
        } else {
            // Archive it
            updateNote({id: noteId, isArchived: true})
        }
    }
  };
  
  const createFolder = (folderData: Partial<Folder> = {}) => {
    const folderName = prompt("Enter folder name", "New Folder");
    if (folderName) {
        const newFolder: Folder = {
          id: crypto.randomUUID(),
          name: folderName,
          ...folderData,
        };
        setFolders((prevFolders) => [...prevFolders, newFolder]);
    }
  };

  const value = {
    notes,
    folders,
    tags,
    createNote,
    updateNote,
    deleteNote,
    createFolder
  };

  if (!isMounted) {
    return null;
  }

  return (
    <NotesContext.Provider value={value}>
      {children}
    </NotesContext.Provider>
  );
};
