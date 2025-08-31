"use client";

import React, { useContext, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown, List, Hexagon } from "lucide-react";
import { NotesContext } from "@/contexts/notes-context";
import { format } from "date-fns";

type NoteListProps = {
  onNoteSelect: (id: string) => void;
};

export function NoteList({ onNoteSelect }: NoteListProps) {
  const context = useContext(NotesContext);
  const [searchQuery, setSearchQuery] = useState("");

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
  
  const getNoteSnippet = (content: string) => {
    const text = content.replace(/<[^>]+>/g, " ");
    return text.length > 100 ? text.substring(0, 100) + "..." : text || "No additional text";
  };
  
  return (
    <div className="p-4 space-y-4">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
            <h1 className="text-4xl font-bold">Notes</h1>
            <ChevronDown className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-2">
            <List className="h-6 w-6 text-muted-foreground" />
            <Hexagon className="h-6 w-6 text-muted-foreground" />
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
            <div className="space-y-2">
              {notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => onNoteSelect(note.id)}
                  className="w-full text-left p-4 rounded-lg bg-card hover:bg-secondary"
                >
                  <h3 className="font-semibold text-base truncate mb-1">{note.title || "Untitled"}</h3>
                  <p className="text-sm text-muted-foreground truncate">{getNoteSnippet(note.content)}</p>
                  <p className="text-xs text-muted-foreground mt-2">
                    {format(new Date(note.updatedAt), "MM/dd")}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
