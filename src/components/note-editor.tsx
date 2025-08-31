"use client";

import React, { useState, useEffect, useRef, useMemo, useContext } from "react";
import { type Note, type Tag } from "@/lib/types";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Heading3,
  Pin,
  PinOff,
  Lock,
  Unlock,
  Trash2,
  Sparkles,
  X,
  Loader,
  ChevronLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { suggestTags } from "@/ai/flows/suggest-tags";
import { useToast } from "@/hooks/use-toast";
import { NotesContext } from "@/contexts/notes-context";

interface NoteEditorProps {
  note: Note;
  onUpdate: (note: Partial<Note> & { id: string }) => void;
  allTags: Tag[];
}

const RichTextToolbar = ({ onCommand }: { onCommand: (command: string, value?: string) => void }) => {
  const tools = [
    { command: "bold", icon: Bold, tooltip: "Bold" },
    { command: "italic", icon: Italic, tooltip: "Italic" },
    { command: "underline", icon: Underline, tooltip: "Underline" },
    { command: "formatBlock", value: "h1", icon: Heading1, tooltip: "Heading 1" },
    { command: "formatBlock", value: "h2", icon: Heading2, tooltip: "Heading 2" },
    { command: "formatBlock", value: "p", icon: Heading3, tooltip: "Paragraph" },
    { command: "insertUnorderedList", icon: List, tooltip: "Bullet List" },
    { command: "insertOrderedList", icon: ListOrdered, tooltip: "Numbered List" },
  ];

  return (
    <div className="flex items-center gap-1 flex-wrap p-2 border-b">
      {tools.map((tool) => (
        <Button
          key={tool.tooltip}
          variant="ghost"
          size="icon"
          onMouseDown={(e) => {
            e.preventDefault();
            onCommand(tool.command, tool.value);
          }}
          aria-label={tool.tooltip}
        >
          <tool.icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );
};

const TagInput = ({ tags, setTags }: { tags: string[], setTags: (tags: string[]) => void }) => {
  const [inputValue, setInputValue] = useState("");

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      const newTag = inputValue.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setInputValue("");
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2">
      <div className="flex flex-wrap gap-2">
        {tags.map(tag => (
          <Badge key={tag} variant="secondary" className="pl-3 pr-1">
            {tag}
            <button onClick={() => removeTag(tag)} className="ml-1 rounded-full hover:bg-destructive/20 p-0.5">
              <X className="h-3 w-3" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add a tag..."
        className="flex-1 h-8 border-none shadow-none focus-visible:ring-0 min-w-[100px]"
      />
    </div>
  );
};

export function NoteEditor({ note, onUpdate }: NoteEditorProps) {
  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [tags, setTags] = useState(note.tags);
  const [isLocked, setIsLocked] = useState(note.isLocked);
  const [isUnlocked, setIsUnlocked] = useState(!note.isLocked);

  const [isSuggestingTags, setIsSuggestingTags] = useState(false);
  const [suggestedTags, setSuggestedTags] = useState<string[]>([]);
  const contentRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const notesContext = useContext(NotesContext);


  useEffect(() => {
    const handler = setTimeout(() => {
      if (title !== note.title || content !== note.content || tags !== note.tags) {
        onUpdate({ id: note.id, title, content, tags, updatedAt: Date.now() });
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [title, content, tags, note.id, note.title, note.content, note.tags, onUpdate]);
  
  const handleContentChange = (e: React.FormEvent<HTMLDivElement>) => {
    setContent(e.currentTarget.innerHTML);
  };

  const handleCommand = (command: string, value?: string) => {
    document.execCommand(command, false, value);
    contentRef.current?.focus();
    setContent(contentRef.current?.innerHTML || "");
  };
  
  const handleSuggestTags = async () => {
    setIsSuggestingTags(true);
    setSuggestedTags([]);
    const textContent = content.replace(/<[^>]*>/g, " ");
    try {
      const result = await suggestTags({ noteContent: `${title}\n${textContent}` });
      setSuggestedTags(result.tags);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "AI Error",
        description: "Could not suggest tags. Please try again.",
      });
    } finally {
      setIsSuggestingTags(false);
    }
  };

  const addSuggestedTag = (tag: string) => {
    if (!tags.includes(tag.toLowerCase())) {
      setTags([...tags, tag.toLowerCase()]);
    }
  };

  const togglePin = () => {
    onUpdate({ id: note.id, isPinned: !note.isPinned });
  };
  
  const toggleLock = () => {
    if (isUnlocked) {
      onUpdate({ id: note.id, isLocked: true });
      setIsUnlocked(false);
      setIsLocked(true);
    } else {
      const password = window.prompt("Enter password to unlock (hint: 1234)");
      if (password === "1234") {
        onUpdate({ id: note.id, isLocked: false });
        setIsUnlocked(true);
        setIsLocked(false);
      } else {
        alert("Incorrect password.");
      }
    }
  };

  const handleDelete = () => {
    if (window.confirm("Are you sure you want to delete this note?")) {
      notesContext?.deleteNote(note.id);
    }
  };

  const lastUpdated = useMemo(() => {
    return new Date(note.updatedAt).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }, [note.updatedAt]);

  if (!isUnlocked) {
     return (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-card text-card-foreground">
            <Lock className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-2xl font-bold mb-2">Note Locked</h2>
            <p className="text-muted-foreground mb-4">Enter the password to view this note.</p>
            <Button onClick={toggleLock}>
                <Unlock className="mr-2 h-4 w-4" /> Unlock Note
            </Button>
        </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0 bg-card text-card-foreground">
      <header className="flex items-center p-2 pr-4 border-b h-14 shrink-0">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="md:hidden">
              <ChevronLeft />
          </Button>
        </div>
        <div className="flex-1">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Untitled Note"
            className="border-none text-lg font-bold tracking-tight shadow-none focus-visible:ring-0 bg-transparent"
          />
        </div>
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleSuggestTags} disabled={isSuggestingTags}>
                {isSuggestingTags ? <Loader className="h-4 w-4 animate-spin"/> : <Sparkles className="h-4 w-4" />}
              </Button>
            </PopoverTrigger>
            {suggestedTags.length > 0 && (
              <PopoverContent className="w-auto p-2">
                <div className="flex flex-wrap gap-2">
                  {suggestedTags.map((tag) => (
                    <Button key={tag} size="sm" variant="outline" onClick={() => addSuggestedTag(tag)}>
                      {tag}
                    </Button>
                  ))}
                </div>
              </PopoverContent>
            )}
          </Popover>
          <Button variant="ghost" size="icon" onClick={togglePin}>
            {note.isPinned ? <PinOff className="h-4 w-4 text-primary" /> : <Pin className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleLock}>
            {isUnlocked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="hover:text-destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </header>
      
      <div className="flex-1 flex flex-col min-h-0">
        <RichTextToolbar onCommand={handleCommand} />
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div
            ref={contentRef}
            contentEditable
            onInput={handleContentChange}
            dangerouslySetInnerHTML={{ __html: content }}
            className="note-editor-content"
          />
        </div>
        <Separator />
        <div className="shrink-0">
          <TagInput tags={tags} setTags={setTags} />
        </div>
        <footer className="shrink-0 text-xs text-muted-foreground p-2 text-center border-t">
          Last updated: {lastUpdated}
        </footer>
      </div>
    </div>
  );
}
