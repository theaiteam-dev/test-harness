import type { Todo } from '../api/types';

export interface TodoListProps {
  todos: Todo[];
  error?: string | null;
  onToggle: (id: string) => void;
  onEdit: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
}
