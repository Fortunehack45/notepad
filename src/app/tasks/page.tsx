
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ListFilter, Search, X, Clock, ChevronUp, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";

const initialTasks: Task[] = [
  { id: Date.now(), text: "Welcome to your new task list!", completed: false },
  { id: Date.now() + 1, text: "Click the '+' to add a new task.", completed: false },
  { id: Date.now() + 2, text: "Check this off to complete it.", completed: false },
];

interface Task {
    id: number;
    text: string;
    completed: boolean;
}

const useLocalStorage = <T,>(key: string, initialValue: T): [T, React.Dispatch<React.SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() => initialValue);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      } else {
        window.localStorage.setItem(key, JSON.stringify(initialValue));
        setStoredValue(initialValue);
      }
    } catch (error) {
      console.error(error);
      setStoredValue(initialValue);
    }
  }, [key, initialValue, isMounted]);


  const setValue: React.Dispatch<React.SetStateAction<T>> = (value) => {
    if(!isMounted) return;
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};


export default function TasksPage() {
    const [tasks, setTasks] = useLocalStorage<Task[]>("tasks", initialTasks);
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddingTask, setIsAddingTask] = useState(false);
    const [newTaskText, setNewTaskText] = useState("");
    const [showCompleted, setShowCompleted] = useState(true);

    useEffect(() => {
        const handleCreateTask = () => setIsAddingTask(true);
        window.addEventListener('create-task', handleCreateTask);
        return () => window.removeEventListener('create-task', handleCreateTask);
    }, []);


    const handleToggleTask = (id: number) => {
        setTasks(
            tasks.map((task) =>
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };
    
    const handleAddTask = () => {
        if (newTaskText.trim() === "") return;

        const newTask: Task = {
            id: Date.now(),
            text: newTaskText,
            completed: false,
        };
        setTasks([newTask, ...tasks]);
        setNewTaskText("");
        setIsAddingTask(false);
    }

    const filteredTasks = tasks.filter((task) => 
        task.text.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const incompleteTasks = filteredTasks.filter(task => !task.completed);
    const completedTasks = filteredTasks.filter(task => task.completed);

    return (
        <div className="flex flex-col h-full bg-background text-foreground">
            <div className="flex-shrink-0 p-4 md:p-6">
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
                <div className="relative mt-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                    <Input 
                        placeholder="Search" 
                        className="pl-10 h-12 w-full bg-secondary border-none rounded-full focus-visible:ring-primary"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto px-4 md:px-6">
                <div className="pb-4">
                    <div className="space-y-4">
                        <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">To Be Completed</h2>
                        {incompleteTasks.map((task) => (
                            <Card key={task.id} className="bg-secondary/50 rounded-xl border-none">
                                <CardContent className="p-4 flex items-center">
                                    <Checkbox 
                                        id={`task-${task.id}`}
                                        checked={task.completed}
                                        onCheckedChange={() => handleToggleTask(task.id)} 
                                        className="h-6 w-6 rounded-full"
                                    />
                                    <label htmlFor={`task-${task.id}`} className="ml-4 text-base">{task.text}</label>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    {completedTasks.length > 0 && (
                        <div className="pt-6">
                            <button className="flex justify-between items-center w-full mb-4" onClick={() => setShowCompleted(!showCompleted)}>
                                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Completed</h2>
                                {showCompleted ? <ChevronUp className="h-5 w-5 text-muted-foreground" /> : <ChevronDown className="h-5 w-5 text-muted-foreground" />}
                            </button>
                            
                            <AnimatePresence>
                            {showCompleted && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden space-y-4"
                                >
                                    {completedTasks.map((task) => (
                                        <Card key={task.id} className="bg-secondary/50 rounded-xl border-none">
                                            <CardContent className="p-4 flex items-center">
                                                <Checkbox 
                                                    id={`task-${task.id}`}
                                                    checked={task.completed}
                                                    onCheckedChange={() => handleToggleTask(task.id)} 
                                                    className="h-6 w-6 rounded-full"
                                                />
                                                <label htmlFor={`task-${task.id}`} className="ml-4 text-base text-muted-foreground line-through">{task.text}</label>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </motion.div>
                            )}
                            </AnimatePresence>
                        </div>
                    )}
                </div>
            </div>

            {isAddingTask && (
                <div className="fixed bottom-0 left-0 right-0 z-50">
                    <AnimatePresence>
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", stiffness: 300, damping: 30 }}
                            
                        >
                            <Card className="bg-card border-t-2 rounded-t-2xl shadow-lg">
                                <div className="p-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <h2 className="text-lg font-semibold">New Task</h2>
                                        <Button variant="ghost" size="icon" onClick={() => setIsAddingTask(false)}>
                                            <X className="h-5 w-5" />
                                        </Button>
                                    </div>
                                    <Input
                                        placeholder="Add a task"
                                        className="h-12 bg-secondary border-none rounded-lg text-base"
                                        value={newTaskText}
                                        onChange={(e) => setNewTaskText(e.target.value)}
                                        autoFocus
                                    />
                                    <div className="flex justify-between items-center mt-4">
                                        <Button variant="outline" className="rounded-full">
                                            <Clock className="mr-2 h-4 w-4" />
                                            Add Reminder
                                        </Button>
                                        <Button 
                                            className="bg-primary text-primary-foreground rounded-full px-6"
                                            onClick={handleAddTask}
                                        >
                                            Save
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
