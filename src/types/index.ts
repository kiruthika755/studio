export type Task = {
  id: string;
  text: string;
  completed: boolean;
  category?: string;
  priority?: 'High' | 'Medium' | 'Low';
};
