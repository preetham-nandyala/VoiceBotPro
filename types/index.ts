export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
  isError?: boolean;
  isStreaming?: boolean;
  audioUrl?: string;
}

export type BotStatus = 'idle' | 'listening' | 'thinking' | 'speaking';

export interface HistoryEntry {
  role: 'user' | 'assistant';
  content: string;
}
