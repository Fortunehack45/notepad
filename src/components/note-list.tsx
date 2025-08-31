
"use client";

import React, { useContext, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, List, LayoutGrid, Rows, ChevronDown } from "lucide-react";
import { NotesContext } from "@/contexts/notes-context";
import { format } from "date-fns";
import { type Note } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { EmptyState } from "./empty-state";


type NoteListProps = {
  onNoteSelect: (id: string) => void;
};

type ViewMode = "list" | "grid" | "detail";

const NoteCard = ({ note, viewMode, onNoteSelect }: { note: Note, viewMode: ViewMode, onNoteSelect: (id: string) => void }) => {
    const getNoteSnippet = (content: string) => {
        const text = content.replace(/<[^>]+>/g, " ");
        const maxLength = viewMode === 'grid' ? 100 : 120;
        return text.length > maxLength ? text.substring(0, maxLength) + "..." : text || "No additional text";
    };

    return (
      <Card
        onClick={() => onNoteSelect(note.id)}
        className={cn("w-full text-left bg-card hover:bg-secondary/50 cursor-pointer transition-colors", {
          "h-48 flex flex-col": viewMode === 'grid',
        })}
      >
        <CardContent className="p-4 flex flex-col h-full">
          <h3 className={cn("font-semibold truncate mb-2", {
              "text-lg": viewMode !== 'grid',
              "text-base": viewMode === 'grid'
          })}>{note.title || "Untitled"}</h3>
          
          <p className={cn("text-muted-foreground text-sm", {
              "line-clamp-3": viewMode === 'grid',
              "truncate": viewMode !== 'grid',
          })}>{getNoteSnippet(note.content)}</p>

          <div className="flex-grow"></div>

          <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-muted-foreground">
                  {format(new Date(note.updatedAt), viewMode === 'detail' ? "MMMM dd, yyyy" : "MMM dd")}
              </p>
              <div className="flex gap-2">
                {note.tags.slice(0, 2).map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
              </div>
          </div>
        </CardContent>
      </Card>
    )
}

export function NoteList({ onNoteSelect }: NoteListProps) {
  const context = useContext(NotesContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  const { notes, createNote } = context || {};

  React.useEffect(() => {
    const handleCreateNote = () => {
        if (createNote) {
            const newNoteId = createNote();
            onNoteSelect(newNoteId);
        }
    }
    window.addEventListener('create-note', handleCreateNote);
    return () => window.removeEventListener('create-note', handleCreateNote);
  }, [createNote, onNoteSelect]);


  const groupedNotes = useMemo(() => {
    if (!notes) return {};
    let filteredNotes = notes.filter((note) => !note.isArchived);

    if (searchQuery) {
      const lowercasedQuery = searchQuery.toLowerCase();
      filteredNotes = filteredNotes.filter(
        (note) =>
          note.title.toLowerCase().includes(lowercasedQuery) ||
          note.content.toLowerCase().includes(lowercasedQuery) ||
          note.tags.some((tag) => tag.toLowerCase().includes(lowercasedQuery))
      );
    }
    
    filteredNotes.sort((a, b) => b.updatedAt - a.updatedAt);

    return filteredNotes.reduce((acc, note) => {
      const month = format(new Date(note.updatedAt), "MMMM yyyy");
      if (!acc[month]) {
        acc[month] = [];
      }
      acc[month].push(note);
      return acc;
    }, {} as Record<string, Note[]>);

  }, [notes, searchQuery]);

  if (!context) return null;
  
  const hasNotes = notes && Object.keys(notes).length > 0;
  const hasSearchResults = Object.keys(groupedNotes).length > 0;

  return (
    <div className="p-4 md:p-6 h-full flex flex-col">
      <header className="flex items-center justify-between flex-shrink-0 h-14">
        <h1 className="text-2xl font-bold">Notes</h1>
        <div className="flex items-center gap-2 rounded-lg bg-secondary p-1">
          <button onClick={() => setViewMode('list')} className={cn("p-2 rounded-md", {"bg-background text-primary shadow-sm": viewMode === 'list', "text-muted-foreground": viewMode !== 'list'})}>
              <List className="h-5 w-5" />
          </button>
          <button onClick={() => setViewMode('grid')} className={cn("p-2 rounded-md", {"bg-background text-primary shadow-sm": viewMode === 'grid', "text-muted-foreground": viewMode !== 'grid'})}>
              <LayoutGrid className="h-5 w-5" />
          </button>
          <button onClick={() => setViewMode('detail')} className={cn("p-2 rounded-md", {"bg-background text-primary shadow-sm": viewMode === 'detail', "text-muted-foreground": viewMode !== 'detail'})}>
              <Rows className="h-5 w-5" />
          </button>
        </div>
      </header>
      <div className="relative pt-4 flex-shrink-0">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search notes..."
          className="pl-10 h-11 w-full bg-secondary border-none focus-visible:ring-primary"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="flex-1 overflow-y-auto pt-4">
        {hasSearchResults ? (
          <div className="space-y-8">
              {Object.entries(groupedNotes).map(([month, notes]) => (
              <div key={month}>
                  <h2 className="font-semibold text-lg mb-4 px-2">{month}</h2>
                  <div className={cn({
                      "space-y-3": viewMode !== 'grid',
                      "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4": viewMode === 'grid',
                  })}>
                  {notes.map((note) => (
                      <NoteCard key={note.id} note={note} viewMode={viewMode} onNoteSelect={onNoteSelect} />
                  ))}
                  </div>
              </div>
              ))}
          </div>
        ) : (
          <div className="flex-1 flex h-full items-center justify-center">
              <EmptyState 
                  title={hasNotes ? "No results found" : "No notes yet"}
                  description={hasNotes ? "Try a different search query." : "Create your first note to get started."}
              />
          </div>
        )}
      </div>
    </div>
  );
}
