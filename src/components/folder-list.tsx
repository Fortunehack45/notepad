"use client";

import React, { useContext } from "react";
import { NotesContext } from "@/contexts/notes-context";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FileText, Trash2, ChevronUp, Folder as FolderIcon, Lock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { type Note } from "@/lib/types";

export default function FolderList() {
  const context = useContext(NotesContext);

  if (!context) {
    return null; // or a loading spinner
  }

  const { folders, notes, createFolder } = context;

  const getNotesInFolder = (folderId: string | null) => {
    if (folderId === null) return []; // "All" is handled separately
    return notes.filter((note) => note.folderId === folderId);
  };
  
  const lockedNotesCount = notes.filter(note => note.isLocked).length;

  return (
    <div className="p-4 bg-background text-foreground h-screen flex flex-col">
        <header className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
                <Link href="/" className="flex items-center gap-2">
                    <h1 className="text-4xl font-bold">Folder</h1>
                    <ChevronUp className="h-6 w-6 text-muted-foreground" />
                </Link>
            </div>
        </header>

        <div className="space-y-4 flex-1">
            <Card className="p-2 bg-card">
                 <Button variant="ghost" className="w-full justify-start text-base h-12">
                    <FileText className="mr-4 h-6 w-6" /> All
                </Button>
                <Button variant="ghost" className="w-full justify-start text-base h-12">
                    <Trash2 className="mr-4 h-6 w-6" /> Recently Deleted
                </Button>
            </Card>

            <div className="space-y-2">
                 <Card className="p-4 flex items-center bg-card hover:bg-secondary cursor-pointer">
                    <Image src="https://picsum.photos/80/80" alt="Notes" width={48} height={48} className="rounded-md mr-4" data-ai-hint="notes document" />
                    <div className="flex-1">
                        <h3 className="font-semibold">Notes</h3>
                        <p className="text-sm text-muted-foreground">{notes.length}</p>
                    </div>
                </Card>
                <Card className="p-4 flex items-center bg-card hover:bg-secondary cursor-pointer">
                    <div className="w-12 h-12 rounded-md mr-4 bg-gradient-to-br from-red-400 to-orange-400 flex items-center justify-center">
                        <Lock className="h-6 w-6 text-white"/>
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold">Locked</h3>
                        <p className="text-sm text-muted-foreground">{lockedNotesCount}</p>
                    </div>
                </Card>
                {folders.map(folder => {
                    const notesInFolder = getNotesInFolder(folder.id);
                    return (
                        <Card key={folder.id} className="p-4 flex items-center bg-card hover:bg-secondary cursor-pointer">
                             <Image src="https://picsum.photos/80/80" alt={folder.name} width={48} height={48} className="rounded-md mr-4" data-ai-hint="notes document" />
                            <div className="flex-1">
                                <h3 className="font-semibold">{folder.name}</h3>
                                <p className="text-sm text-muted-foreground">{notesInFolder.length}</p>
                            </div>
                        </Card>
                    )
                })}
            </div>
        </div>

        <div className="py-4">
            <Button className="w-full h-12 text-base" onClick={() => createFolder()}>
                New Folder
            </Button>
        </div>
    </div>
  );
}
