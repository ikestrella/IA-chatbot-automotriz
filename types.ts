export type Sender = 'user' | 'bot';

export enum Topic {
  GREETING = 'GREETING',
  BASIC_CHECK = 'BASIC_CHECK',
  ALERTS = 'ALERTS',
  REMINDERS = 'REMINDERS',
  TIPS = 'TIPS',
  CUSTOM = 'CUSTOM',
}

export interface Option {
  text: string;
  topic: Topic;
}

export interface Message {
  id: string;
  sender: Sender;
  text: string;
  image?: string; // base64 encoded string
  mimeType?: string;
  options?: Option[];
}
