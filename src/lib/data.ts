import type { Note, Folder, Tag } from "@/lib/types";

export const DEFAULT_FOLDERS: Folder[] = [];

export const DEFAULT_TAGS: Tag[] = [];

export const DEFAULT_NOTES: Note[] = [
  {
    id: "welcome-note",
    title: "Welcome to NoteFlow!",
    content: "<h1>Start Your Journey</h1><p>This is your first note. You can edit it, delete it, or create new ones. Pin important notes, lock private ones, and organize them with tags and folders.</p><p>Use the toolbar at the bottom to format your text, add images, and more. Let your ideas flow!</p>",
    tags: ["welcome", "getting-started"],
    folderId: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    isPinned: true,
    isArchived: false,
    isLocked: false,
  },
];
