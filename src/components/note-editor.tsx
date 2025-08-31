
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
  ChevronLeft,
  Undo,
  Redo,
  MoreVertical,
  Tags,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { suggestTags } from "@/ai/flows/suggest-tags";
import { useToast } from "@/hooks/use-toast";
import { NotesContext } from "@/contexts/notes-context";

interface NoteEditorProps {
  note: Note;
  onUpdate: (note: Partial<Note> & { id: string }) => void;
  allTags: Tag[];
}

const RichTextToolbar = ({ onCommand, onSuggestTags, isSuggestingTags, onTagsClick }: { onCommand: (command: string, value?: string) => void, onSuggestTags: () => void, isSuggestingTags: boolean, onTagsClick: () => void }) => {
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
    <div className="flex items-center gap-1 flex-wrap p-2 border-t bg-background">
      <Button variant="ghost" size="icon" onClick={onSuggestTags} disabled={isSuggestingTags}>
        {isSuggestingTags ? <Loader className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={onTagsClick}>
        <Tags className="h-4 w-4" />
      </Button>
      <Separator orientation="vertical" className="h-6 mx-1" />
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
  const [isTagSheetOpen, setTagSheetOpen] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const editorNode = editorRef.current;
    if (!editorNode) return;

    let initialHeight = editorNode.offsetHeight;
    const resizeObserver = new ResizeObserver(() => {
        if(editorNode.offsetHeight < initialHeight - 100) {
            setIsKeyboardVisible(true)
        } else {
            setIsKeyboardVisible(false)
        }
    });

    resizeObserver.observe(editorNode);
    return () => resizeObserver.disconnect();
  }, []);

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
    <div ref={editorRef} className="h-full flex flex-col bg-card text-card-foreground">
      <header className="flex items-center p-2 pr-4 border-b h-14 shrink-0">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
            <ChevronLeft />
          </Button>
          <span className="font-semibold">Notes</span>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onMouseDown={(e) => { e.preventDefault(); handleCommand('undo'); }}>
            <Undo className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onMouseDown={(e) => { e.preventDefault(); handleCommand('redo'); }}>
            <Redo className="h-4 w-4" />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={togglePin}>
                {note.isPinned ? <PinOff className="mr-2 h-4 w-4" /> : <Pin className="mr-2 h-4 w-4" />}
                <span>{note.isPinned ? 'Unpin' : 'Pin'}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={toggleLock}>
                {isUnlocked ? <Lock className="mr-2 h-4 w-4" /> : <Unlock className="mr-2 h-4 w-4" />}
                <span>{isUnlocked ? 'Lock' : 'Unlock'}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="border-none text-2xl font-bold tracking-tight shadow-none focus-visible:ring-0 bg-transparent px-0 h-auto"
          />
          <div
            ref={contentRef}
            contentEditable
            onInput={handleContentChange}
            dangerouslySetInnerHTML={{ __html: content }}
            className="note-editor-content"
            data-placeholder="Note something down"
          />
        </div>
        
        <footer className="shrink-0 text-xs text-muted-foreground p-2 text-center border-t">
          Last updated: {lastUpdated}
        </footer>

        <div className={`bottom-0 left-0 right-0 w-full ${isKeyboardVisible ? 'fixed' : 'relative'}`}>
            <Sheet open={isTagSheetOpen} onOpenChange={setTagSheetOpen}>
              <SheetTrigger asChild>
                  <button className="hidden">Open Tag Sheet</button>
              </SheetTrigger>
              <SheetContent side="bottom" className="rounded-t-lg">
                  <SheetHeader>
                  <SheetTitle>Tags</SheetTitle>
                  </SheetHeader>
                  <div className="py-4">
                  <TagInput tags={tags} setTags={setTags} />
                  <Separator className="my-4" />
                  {isSuggestingTags ? (
                      <div className="flex justify-center">
                      <Loader className="h-6 w-6 animate-spin" />
                      </div>
                  ) : (
                      <>
                      {suggestedTags.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                          {suggestedTags.map((tag) => (
                              <Button key={tag} size="sm" variant="outline" onClick={() => addSuggestedTag(tag)}>
                              {tag}
                              </Button>
                          ))}
                          </div>
                      )}
                      </>
                  )}
                  </div>
              </SheetContent>
            </Sheet>
            <RichTextToolbar 
              onCommand={handleCommand}
              onSuggestTags={handleSuggestTags}
              isSuggestingTags={isSuggestingTags}
              onTagsClick={() => setTagSheetOpen(true)}
            />
        </div>
      </div>
    </div>
  );
}
