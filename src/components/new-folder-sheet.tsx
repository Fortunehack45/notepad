
"use client";

import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface NewFolderSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onCreateFolder: (name: string, color: string) => void;
}

const colors = [
  "#4A90E2", // Blue
  "#F5A623", // Orange
  "#BD10E0", // Purple
  "#7ED321", // Green
  "#D0021B", // Red
  "#4A4A4A", // Dark Gray
  "#F8E71C", // Yellow
  "#50E3C2", // Teal
];

const FolderPreview = ({ color }: { color: string }) => (
    <div className="flex items-center justify-center py-8">
        <div 
            className="w-32 h-40 rounded-lg flex items-center justify-center transition-colors"
            style={{ backgroundColor: color }}
        >
            <span className="text-white font-bold text-lg opacity-75">NOTES</span>
        </div>
    </div>
);

const ColorSwatch = ({ color, isSelected, onClick }: { color: string, isSelected: boolean, onClick: () => void }) => (
    <button
        onClick={onClick}
        className={cn(
            "w-16 h-20 rounded-md transition-all",
            isSelected && "ring-2 ring-primary ring-offset-2 ring-offset-background"
        )}
        style={{ backgroundColor: color }}
    >
        <span className="sr-only">{color}</span>
    </button>
)

export default function NewFolderSheet({ isOpen, onOpenChange, onCreateFolder }: NewFolderSheetProps) {
  const [folderName, setFolderName] = useState("");
  const [selectedColor, setSelectedColor] = useState(colors[0]);

  const handleCreate = () => {
    onCreateFolder(folderName || "Unnamed Folder", selectedColor);
    setFolderName("");
    setSelectedColor(colors[0]);
  };

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] rounded-t-2xl flex flex-col">
        <SheetHeader className="text-center">
          <SheetTitle>New Folder</SheetTitle>
        </SheetHeader>
        <div className="flex-1 flex flex-col justify-between p-4">
            <div className="flex-1">
                <FolderPreview color={selectedColor} />
                <Tabs defaultValue="solid">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="solid">Solid Color</TabsTrigger>
                        <TabsTrigger value="gradation" disabled>Gradation</TabsTrigger>
                        <TabsTrigger value="graphics" disabled>Graphics</TabsTrigger>
                        <TabsTrigger value="culture" disabled>Culture</TabsTrigger>
                    </TabsList>
                    <TabsContent value="solid" className="pt-4">
                        <div className="grid grid-cols-4 gap-4">
                            {colors.map(color => (
                                <ColorSwatch 
                                    key={color}
                                    color={color}
                                    isSelected={selectedColor === color}
                                    onClick={() => setSelectedColor(color)}
                                />
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </div>
            
            <div className="space-y-4">
                 <Input 
                    placeholder="Unnamed Folder"
                    value={folderName}
                    onChange={(e) => setFolderName(e.target.value)}
                    className="h-12 text-center text-lg border-none focus-visible:ring-0 focus-visible:ring-offset-0 bg-transparent"
                />

                <Button className="w-full h-12 text-lg" onClick={handleCreate}>
                    Completed
                </Button>
            </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
