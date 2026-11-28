import React, { createContext, useContext, useState } from 'react';
import { INITIAL_TASKS } from '../data/tasks';
import { NewTaskInput, Task } from '../types/task';

interface TasksContextValue {
  tasks: Task[];
  addTask: (input: NewTaskInput) => Task;
  deleteTask: (id: number) => void;
  toggleTaskDone: (id: number) => void;
  getTaskById: (id: number) => Task | undefined;
}

const TasksContext = createContext<TasksContextValue | undefined>(undefined);

interface TasksProviderProps {
  children: React.ReactNode;
}

export function TasksProvider({ children }: TasksProviderProps): React.JSX.Element {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [nextId, setNextId] = useState<number>(4);

  const addTask = (input: NewTaskInput): Task => {
    const created: Task = {
      id: nextId,
      title: input.title.trim(),
      notes: input.notes.trim(),
      dueDate: input.dueDate.trim() || 'No due date',
      priority: input.priority,
      done: false,
    };
    setTasks((prev) => [created, ...prev]);
    setNextId((prev) => prev + 1);
    return created;
  };

  const deleteTask = (id: number): void => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleTaskDone = (id: number): void => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const getTaskById = (id: number): Task | undefined => {
    return tasks.find((item) => item.id === id);
  };

  return (
    <TasksContext.Provider
      value={{
        tasks,
        addTask,
        deleteTask,
        toggleTaskDone,
        getTaskById,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks must be used within a TasksProvider');
  }
  return context;
}
