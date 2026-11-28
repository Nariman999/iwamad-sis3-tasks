export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  title: string;
  notes: string;
  dueDate: string;
  priority: TaskPriority;
  done: boolean;
}

export interface NewTaskInput {
  title: string;
  notes: string;
  dueDate: string;
  priority: TaskPriority;
}
