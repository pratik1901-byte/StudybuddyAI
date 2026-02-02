export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

export enum MenuOption {
  CREATE_PLAN = 'A',
  UPDATE_PLAN = 'B',
  QUIZ = 'C',
  MOTIVATION = 'D'
}
