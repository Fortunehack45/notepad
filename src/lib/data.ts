import type { Note, Folder, Tag } from "@/lib/types";

export const DEFAULT_FOLDERS: Folder[] = [
  { id: "work", name: "Work", color: "#4A90E2" },
  { id: "personal", name: "Personal", color: "#F5A623" },
  { id: "ideas", name: "Ideas", color: "#7ED321" },
];

export const DEFAULT_TAGS: Tag[] = [
  { id: "important", name: "important" },
  { id: "inspiration", name: "inspiration" },
  { id: "todo", name: "todo" },
];

export const DEFAULT_NOTES: Note[] = [
  {
    id: "1",
    title: "Project Phoenix Kick-off",
    content: "<h1>Meeting Notes</h1><p><b>Attendees:</b> John, Sarah, Mike</p><p>We discussed the main objectives for Project Phoenix. The goal is to launch the new feature by the end of Q3. We need to finalize the design mockups by next week.</p><ul><li>Finalize project goals</li><li>Define team roles</li><li>Set timeline</li></ul>",
    tags: ["important", "work"],
    folderId: "work",
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2,
    updatedAt: Date.now() - 1000 * 60 * 60 * 2,
    isPinned: true,
    isArchived: false,
    isLocked: false,
  },
  {
    id: "2",
    title: "Weekly Grocery List",
    content: "<h2>Shopping List</h2><p>Here's what we need for the week:</p><ul><li>Milk</li><li>Bread</li><li>Eggs</li><li>Cheese</li><li>Apples & Bananas</li></ul>",
    tags: ["todo"],
    folderId: "personal",
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    updatedAt: Date.now() - 1000 * 60 * 30,
    isPinned: false,
    isArchived: false,
    isLocked: false,
  },
  {
    id: "3",
    title: "Social App Idea",
    content: "<h2>A new social media app idea</h2><p>What if there was an app that only allowed you to post <i>positive news</i> and stories? It could be a great way to combat the negativity online. Users could share uplifting content and connect with others who want to focus on the good in the world.</p>",
    tags: ["inspiration", "ideas"],
    folderId: "ideas",
    createdAt: Date.now() - 1000 * 60 * 60 * 5,
    updatedAt: Date.now() - 1000 * 60 * 5,
    isPinned: false,
    isArchived: false,
    isLocked: true,
  },
    {
    id: "4",
    title: "Gardening Plan",
    content: "<h2>Spring Planting</h2><p>This spring, I want to plant:</p><ul><li>Tomatoes (Roma, Cherry)</li><li>Cucumbers</li><li>Bell Peppers</li></ul><p>Need to prepare the soil next weekend.</p>",
    tags: ["todo", "personal"],
    folderId: "personal",
    createdAt: Date.now() - 1000 * 60 * 60 * 72,
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
    isPinned: false,
    isArchived: false,
    isLocked: false,
  },
];
