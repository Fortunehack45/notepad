
"use client";

import { Home, Folder, Plus, Settings, CheckSquare } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useContext } from 'react';
import { NotesContext } from '@/contexts/notes-context';

export default function BottomNav() {
  const pathname = usePathname();
  const notesContext = useContext(NotesContext);
  
  const handleCreateNote = () => {
    // This is a bit of a hack to trigger the creation in the main layout
    // A more robust solution might use a global state manager like Zustand or Redux
    // Or lift the state higher.
    const event = new CustomEvent('create-note');
    window.dispatchEvent(event);
  };
  
  const handleCreateTask = () => {
    // Placeholder for creating a task
    alert("Creating a new task!");
  };

  const navItems = [
    { href: '/', icon: Home, label: 'Notes' },
    { href: '/tasks', icon: CheckSquare, label: 'Tasks' },
    { href: '/folders', icon: Folder, label: 'Folders' },
    { href: '/settings', icon: Settings, label: 'Settings' },
  ];
  
  const showAddButton = ['/', '/tasks'].includes(pathname);
  
  const onAddClick = () => {
    if (pathname === '/') {
        handleCreateNote();
    } else if (pathname === '/tasks') {
        handleCreateTask();
    }
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 h-16 bg-background border-t md:hidden">
        <div className="flex justify-around items-center h-full max-w-md mx-auto">
          {navItems.map((item) => (
            <Link
              href={item.href}
              key={item.href}
              className={cn(
                'flex flex-col items-center justify-center text-muted-foreground w-full h-full',
                { 'text-primary': pathname === item.href }
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
      {showAddButton && (
        <div className="fixed bottom-20 right-4 md:hidden">
          <Button size="icon" className="w-16 h-16 rounded-full shadow-lg" onClick={onAddClick}>
              <Plus className="h-8 w-8" />
          </Button>
        </div>
      )}
    </>
  );
}
