"use client";

import React, { useContext } from "react";
import { NotesContext } from "@/contexts/notes-context";
import { Button } from "@/components/ui/button";
import { FileText, Trash2, Folder as FolderIcon, Lock, Plus, ChevronLeft } from "lucide-react";
import Link from 'next/link';

export function FolderList() {
  const context = useContext(NotesContext);

  if (!context) {
    return null; // or a loading spinner
  }

  const { folders, notes, createFolder } = context;

  const lockedNotesCount = notes.filter(note => note.isLocked).length;
  const allNotesCount = notes.length;
  const recentlyDeletedCount = notes.filter(note => note.isArchived).length;


  return (
    <div className="p-4 bg-background text-foreground h-full flex flex-col">
        <header className="flex items-center mb-4 h-14">
            <Button variant="ghost" size="icon" asChild>
                <Link href="/">
                    <ChevronLeft />
                </Link>
            </Button>
            <h1 className="text-2xl font-bold ml-2">Folders</h1>
        </header>

        <div className="space-y-4 flex-1 overflow-y-auto">
            <div className="space-y-1">
                 <Button variant="ghost" className="w-full justify-start text-base h-12">
                    <FileText className="mr-4 h-5 w-5" /> All Notes
                    <span className="ml-auto text-sm text-muted-foreground">{allNotesCount}</span>
                </Button>
                <Button variant="ghost" className="w-full justify-start text-base h-12">
                    <Trash2 className="mr-4 h-5 w-5" /> Recently Deleted
                    <span className="ml-auto text-sm text-muted-foreground">{recentlyDeletedCount}</span>
                </Button>
                 <Button variant="ghost" className="w-full justify-start text-base h-12">
                    <Lock className="mr-4 h-5 w-5" /> Locked Notes
                    <span className="ml-auto text-sm text-muted-foreground">{lockedNotesCount}</span>
                </Button>
            </div>

            <div className="space-y-2 pt-4">
                <h2 className="px-4 text-sm font-semibold text-muted-foreground">Folders</h2>
                {folders.map(folder => {
                    const notesInFolder = notes.filter(n => n.folderId === folder.id).length;
                    return (
                        <Button variant="ghost" key={folder.id} className="w-full justify-start text-base h-12">
                            <FolderIcon className="mr-4 h-5 w-5" />
                            <span className="truncate">{folder.name}</span>
                            <span className="ml-auto text-sm text-muted-foreground">{notesInFolder}</span>
                        </Button>
                    )
                })}
            </div>
        </div>

        <div className="pt-4 border-t">
            <Button className="w-full h-12 text-base" variant="outline" onClick={() => createFolder()}>
                <Plus className="mr-2 h-5 w-5" />
                New Folder
            </Button>
        </div>
    </div>
  );
}
