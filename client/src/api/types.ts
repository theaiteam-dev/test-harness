export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface ApiError {
  message: string;
}
