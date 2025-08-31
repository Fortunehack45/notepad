"use client";

import { Home, ClipboardCheck, Plus, Settings } from "lucide-react";
import { Button } from "./ui/button";

interface BottomNavProps {
    onCreateNote: () => void;
}

export function BottomNav({ onCreateNote }: BottomNavProps) {
  return (
    <div className="sticky bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur-sm">
        <div className="relative flex items-center justify-around h-16">
            <Button variant="ghost" className="flex flex-col items-center h-auto text-primary">
                <Home className="h-6 w-6" />
                <span className="text-xs">Notes</span>
            </Button>
            <Button variant="ghost" className="flex flex-col items-center h-auto text-muted-foreground">
                <ClipboardCheck className="h-6 w-6" />
                <span className="text-xs">Tasks</span>
            </Button>
            <div className="absolute -top-7">
                <Button size="icon" className="rounded-full h-14 w-14 shadow-lg" onClick={onCreateNote}>
                    <Plus className="h-8 w-8" />
                </Button>
            </div>
            <Button variant="ghost" className="flex flex-col items-center h-auto text-muted-foreground">
                <Settings className="h-6 w-6" />
                <span className="text-xs">Settings</span>
            </Button>
        </div>
    </div>
  );
}
