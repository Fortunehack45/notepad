export type Tag = {
  id: string;
  name: string;
};

export type Note = {
  id: string;
  title: string;
  content: string; // HTML content from the rich text editor
  tags: string[]; // array of tag names
  folderId: string | null;
  createdAt: number; // unix timestamp
  updatedAt: number; // unix timestamp
  isPinned: boolean;
  isArchived: boolean;
  isLocked: boolean;
};

export type Folder = {
  id: string;
  name: string;
  color?: string;
};
