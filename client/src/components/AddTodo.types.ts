export interface AddTodoProps {
  onAdd: (title: string) => void | Promise<void>;
  loading?: boolean;
}
