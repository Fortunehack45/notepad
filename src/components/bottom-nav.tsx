"use client";

import { Home, Folder, Plus, User } from 'lucide-react';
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

  const navItems = [
    { href: '/', icon: Home, label: 'Notes' },
    { href: '/folders', icon: Folder, label: 'Folders' },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 h-16 bg-background border-t md:hidden">
      <div className="flex justify-around items-center h-full max-w-md mx-auto">
        {navItems.map((item) => (
          <Link href={item.href} key={item.href} legacyBehavior>
            <a
              className={cn(
                'flex flex-col items-center justify-center text-muted-foreground w-full h-full',
                { 'text-primary': pathname === item.href }
              )}
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{item.label}</span>
            </a>
          </Link>
        ))}
         <div className="w-full flex justify-center items-center">
            <Button size="icon" className="w-14 h-14 rounded-full shadow-lg absolute -top-7" onClick={handleCreateNote}>
                <Plus className="h-7 w-7" />
            </Button>
         </div>
         <Link href="#" legacyBehavior>
            <a className='flex flex-col items-center justify-center text-muted-foreground w-full h-full'>
                <User className="h-6 w-6" />
                <span className="text-xs mt-1">Profile</span>
            </a>
          </Link>
      </div>
    </div>
  );
}
