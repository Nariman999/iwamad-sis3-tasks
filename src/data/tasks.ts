import { Task } from '../types/task';

export const INITIAL_TASKS: Task[] = [
  {
    id: 1,
    title: 'Prepare KBTU Sprint Demo',
    notes: 'Review Expo Router navigation, gestures, and TypeScript strict types before demo.',
    dueDate: 'Today, 18:00',
    priority: 'High',
    done: false,
  },
  {
    id: 2,
    title: 'Practice Karate Kata & Footwork',
    notes: 'Focus on stance transitions, balance, and speed for 45 minutes.',
    dueDate: 'Tomorrow, 09:30',
    priority: 'Medium',
    done: false,
  },
  {
    id: 3,
    title: 'Spanish Vitamina A1 Workbook',
    notes: 'Complete exercises on present tense verbs and short daily dialogues.',
    dueDate: 'Dec 02',
    priority: 'Low',
    done: true,
  },
];
