
"use client";

import React, { useContext, useState } from "react";
import { NotesContext } from "@/contexts/notes-context";
import { Button } from "@/components/ui/button";
import { FileText, Trash2, Folder as FolderIcon, Lock, Plus } from "lucide-react";
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from "@/lib/utils";
import NewFolderSheet from "./new-folder-sheet";

export default function FolderList() {
  const context = useContext(NotesContext);
  const pathname = usePathname();
  const [isNewFolderSheetOpen, setIsNewFolderSheetOpen] = useState(false);

  if (!context) {
    return null; // or a loading spinner
  }

  const { folders, notes, createFolder } = context;

  const lockedNotesCount = notes.filter(note => note.isLocked).length;
  const allNotesCount = notes.filter(note => !note.isArchived).length;
  const recentlyDeletedCount = notes.filter(note => note.isArchived).length;


  const mainItems = [
    { href: '/', icon: FileText, label: 'All Notes', count: allNotesCount },
    { href: '/deleted', icon: Trash2, label: 'Recently Deleted', count: recentlyDeletedCount },
    { href: '/locked', icon: Lock, label: 'Locked Notes', count: lockedNotesCount },
  ];

  return (
    <>
      <div className="p-4 bg-background text-foreground h-full flex flex-col">
          <header className="flex items-center mb-4 h-14 flex-shrink-0">
              <h1 className="text-2xl font-bold ml-2">Folders</h1>
          </header>

          <div className="flex-1 overflow-y-auto space-y-4">
              <div className="space-y-1">
                  {mainItems.map(item => (
                      <Button variant="ghost" className="w-full justify-start text-base h-12" key={item.href} asChild>
                          <Link href={item.href}>
                              <item.icon className={cn("mr-4 h-5 w-5", { "text-primary": pathname === item.href })} />
                              {item.label}
                              <span className="ml-auto text-sm text-muted-foreground">{item.count}</span>
                          </Link>
                      </Button>
                  ))}
              </div>

              <div className="space-y-2 pt-4">
                  <h2 className="px-4 text-sm font-semibold text-muted-foreground">Folders</h2>
                  {folders.map(folder => {
                      const notesInFolder = notes.filter(n => n.folderId === folder.id).length;
                      return (
                          <Button variant="ghost" key={folder.id} className="w-full justify-start text-base h-12">
                              <FolderIcon className="mr-4 h-5 w-5" style={{ color: folder.color }}/>
                              <span className="truncate">{folder.name}</span>
                              <span className="ml-auto text-sm text-muted-foreground">{notesInFolder}</span>
                          </Button>
                      )
                  })}
              </div>
          </div>

          <div className="pt-4 border-t flex-shrink-0">
              <Button className="w-full h-12 text-base" variant="outline" onClick={() => setIsNewFolderSheetOpen(true)}>
                  <Plus className="mr-2 h-5 w-5" />
                  New Folder
              </Button>
          </div>
      </div>
      <NewFolderSheet 
        isOpen={isNewFolderSheetOpen}
        onOpenChange={setIsNewFolderSheetOpen}
        onCreateFolder={(name, color) => {
            createFolder({ name, color });
            setIsNewFolderSheetOpen(false);
        }}
      />
    </>
  );
}
