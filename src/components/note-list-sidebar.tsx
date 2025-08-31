"use client";
import React, { useContext, useMemo, useState } from "react";
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarInput,
  SidebarTrigger,
  SidebarFooter,
} from "@/components/ui/sidebar";
import {
  Folder,
  FileText,
  Plus,
  Search,
  Pin,
  ChevronsRight,
  ChevronsLeft,
  Settings,
} from "lucide-react";
import { NotesContext } from "@/contexts/notes-context";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { NoteFlowLogo } from "./icons";

type NoteListSidebarProps = {
  activeNoteId: string | null;
  setActiveNoteId: (id: string) => void;
};

export function NoteListSidebar({ activeNoteId, setActiveNoteId }: NoteListSidebarProps) {
  const context = useContext(NotesContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  const filteredNotes = useMemo(() => {
    if (!context) return [];
    let notes = context.notes.filter(note => !note.isArchived);

    if (activeFolderId) {
      notes = notes.filter(note => note.folderId === activeFolderId);
    }

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      notes = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(lowercasedQuery) ||
          note.content.toLowerCase().includes(lowercasedQuery) ||
          note.tags.some(tag => tag.toLowerCase().includes(lowercasedQuery))
      );
    }
    
    notes.sort((a, b) => b.updatedAt - a.updatedAt);
    notes.sort((a, b) => (a.isPinned === b.isPinned) ? 0 : a.isPinned ? -1 : 1);

    return notes;
  }, [context, searchQuery, activeFolderId]);

  if (!context) return null;

  const { folders, createNote } = context;

  const handleCreateNote = () => {
    const newNoteId = createNote({ folderId: activeFolderId });
    setActiveNoteId(newNoteId);
  };
  
  const getNoteSnippet = (content: string) => {
    const text = content.replace(/<[^>]+>/g, " ");
    return text.length > 50 ? text.substring(0, 50) + "..." : text || "No additional text";
  };

  return (
    <>
      <SidebarHeader className="h-14 flex items-center p-2 justify-between">
        <NoteFlowLogo className="h-6 w-auto group-data-[collapsible=icon]:hidden"/>
        <SidebarTrigger className="group-data-[collapsible=icon]:hidden"/>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <div className="relative mb-2">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <SidebarInput
              placeholder="Search notes..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={handleCreateNote} className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            New Note
          </Button>
        </SidebarGroup>

        <SidebarMenu>
          <Collapsible defaultOpen>
            <CollapsibleTrigger className="w-full">
              <SidebarGroupLabel className="w-full justify-between hover:bg-sidebar-accent">
                Folders
                <ChevronsRight className="h-4 w-4 transform transition-transform duration-200 [&[data-state=open]]:rotate-90" />
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuItem>
                <SidebarMenuButton size="sm" onClick={() => setActiveFolderId(null)} isActive={!activeFolderId}>All Notes</SidebarMenuButton>
              </SidebarMenuItem>
              {folders.map((folder) => (
                <SidebarMenuItem key={folder.id}>
                  <SidebarMenuButton size="sm" onClick={() => setActiveFolderId(folder.id)} isActive={activeFolderId === folder.id}>
                    <Folder className="h-4 w-4" />
                    {folder.name}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </CollapsibleContent>
          </Collapsible>
        </SidebarMenu>

        <SidebarMenu className="p-2">
          {filteredNotes.map((note) => (
            <SidebarMenuItem key={note.id}>
              <button
                onClick={() => setActiveNoteId(note.id)}
                className={cn(
                  "w-full text-left p-2 rounded-md hover:bg-sidebar-accent",
                  activeNoteId === note.id && "bg-primary/20 hover:bg-primary/30"
                )}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm truncate">{note.title || "Untitled"}</h3>
                  {note.isPinned && <Pin className="h-3 w-3 text-primary" />}
                </div>
                <p className="text-xs text-muted-foreground truncate">{getNoteSnippet(note.content)}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                </p>
              </button>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </>
  );
}
