"use client";

import React, { useContext, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown, List, LayoutGrid, Rows } from "lucide-react";
import { NotesContext } from "@/contexts/notes-context";
import { format } from "date-fns";
import { type Note } from "@/lib/types";
import { cn } from "@/lib/utils";
import Link from 'next/link';

type NoteListProps = {
  onNoteSelect: (id: string) => void;
};

type ViewMode = "list" | "grid" | "detail";

const NoteCard = ({ note, viewMode, onNoteSelect }: { note: Note, viewMode: ViewMode, onNoteSelect: (id: string) => void }) => {
    const getNoteSnippet = (content: string) => {
        const text = content.replace(/<[^>]+>/g, " ");
        if (viewMode === 'grid') {
            return text.length > 80 ? text.substring(0, 80) + "..." : text || "No additional text";
        }
        return text.length > 100 ? text.substring(0, 100) + "..." : text || "No additional text";
    };

    return (
        <button
            onClick={() => onNoteSelect(note.id)}
            className={cn("w-full text-left p-4 rounded-lg bg-card hover:bg-secondary", {
                "flex flex-col": viewMode !== 'grid',
                "h-48": viewMode === 'grid',
                "h-auto": viewMode !== 'grid'
            })}
        >
            <h3 className={cn("font-semibold truncate mb-1", {
                "text-base": viewMode !== 'grid',
                "text-sm": viewMode === 'grid'
            })}>{note.title || "Untitled"}</h3>
            <p className={cn("text-muted-foreground", {
                "text-sm": viewMode !== 'grid',
                "text-xs": viewMode === 'grid',
                "line-clamp-3": viewMode === 'grid',
                 "truncate": viewMode !== 'grid',
            })}>{getNoteSnippet(note.content)}</p>
             <div className="flex-grow"></div>
            <p className="text-xs text-muted-foreground mt-2">
                {format(new Date(note.updatedAt), viewMode === 'detail' ? "MMMM dd, yyyy" : "MM/dd")}
            </p>
        </button>
    )
}

export function NoteList({ onNoteSelect }: NoteListProps) {
  const context = useContext(NotesContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const groupedNotes = useMemo(() => {
    if (!context) return {};
    let notes = context.notes.filter((note) => !note.isArchived);

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      notes = notes.filter(
        (note) =>
          note.title.toLowerCase().includes(lowercasedQuery) ||
          note.content.toLowerCase().includes(lowercasedQuery) ||
          note.tags.some((tag) => tag.toLowerCase().includes(lowercasedQuery))
      );
    }
    
    notes.sort((a, b) => b.updatedAt - a.updatedAt);

    return notes.reduce((acc, note) => {
      const month = format(new Date(note.updatedAt), "MMMM yyyy");
      if (!acc[month]) {
        acc[month] = [];
      }
      acc[month].push(note);
      return acc;
    }, {} as Record<string, typeof notes>);

  }, [context, searchQuery]);

  if (!context) return null;
  
  return (
    <div className="p-4 space-y-4">
      <header className="flex items-center justify-between">
        <Link href="/folders">
            <div className="flex items-center gap-2 cursor-pointer">
                <h1 className="text-4xl font-bold">Notes</h1>
                <ChevronDown className="h-6 w-6 text-muted-foreground" />
            </div>
        </Link>
        <div className="flex items-center gap-2 rounded-full bg-secondary p-1">
            <button onClick={() => setViewMode('list')} className={cn("p-2 rounded-full", {"bg-background text-primary": viewMode === 'list', "text-muted-foreground": viewMode !== 'list'})}>
                <List className="h-5 w-5" />
            </button>
            <button onClick={() => setViewMode('grid')} className={cn("p-2 rounded-full", {"bg-background text-primary": viewMode === 'grid', "text-muted-foreground": viewMode !== 'grid'})}>
                <LayoutGrid className="h-5 w-5" />
            </button>
            <button onClick={() => setViewMode('detail')} className={cn("p-2 rounded-full", {"bg-background text-primary": viewMode === 'detail', "text-muted-foreground": viewMode !== 'detail'})}>
                <Rows className="h-5 w-5" />
            </button>
        </div>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search"
          className="pl-10 h-12 rounded-full bg-secondary border-none"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="space-y-6">
        {Object.entries(groupedNotes).map(([month, notes]) => (
          <div key={month}>
            <h2 className="font-bold text-lg mb-2 px-2">{month}</h2>
            <div className={cn("space-y-2", {
                "grid grid-cols-2 gap-2": viewMode === 'grid',
                "space-y-2": viewMode !== 'grid'
            })}>
              {notes.map((note) => (
                <NoteCard key={note.id} note={note} viewMode={viewMode} onNoteSelect={onNoteSelect} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
