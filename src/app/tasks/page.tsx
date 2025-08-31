
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ListFilter, Search } from "lucide-react";

const initialTasks = [
  { id: 1, text: "Create a Task", completed: false },
  { id: 2, text: "Tap to Edit", completed: false },
  { id: 3, text: "Happy", completed: false },
  { id: 4, text: "Welcome to Tasks", completed: false },
];

export default function TasksPage() {
    const [tasks, setTasks] = useState(initialTasks);
    const [searchQuery, setSearchQuery] = useState("");

    const handleToggleTask = (id: number) => {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };

    const filteredTasks = tasks.filter((task) => 
        task.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full p-4 md:p-6 bg-background text-foreground">
            <header className="flex items-center justify-between h-14">
                <h1 className="text-3xl font-bold">Tasks</h1>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                        <ListFilter className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon">
                        <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.77 5.82 22 7 14.14l-5-4.87 6.91-1.01L12 2z"></path></svg>
                    </Button>
                </div>
            </header>
            <div className="relative mt-4 mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input 
                    placeholder="Search" 
                    className="pl-10 h-12 w-full bg-secondary border-none rounded-full focus-visible:ring-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
            <div className="flex-1 overflow-y-auto space-y-4">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">To Be Completed</h2>
                {filteredTasks.map((task) => (
                    <Card key={task.id} className="bg-secondary/50 rounded-xl border-none">
                        <div className="p-4 flex items-center">
                            <Checkbox 
                                id={`task-${task.id}`}
                                checked={task.completed}
                                onCheckedChange={() => handleToggleTask(task.id)} 
                                className="h-6 w-6 rounded-full"
                            />
                            <label htmlFor={`task-${task.id}`} className="ml-4 text-base">{task.text}</label>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
}
