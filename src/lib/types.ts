export type Mood = "happy" | "neutral" | "sad";

export interface JournalEntry {
  id: string;
  title: string;
  content: string;
  date: string;
  mood: Mood;
  tags: string[];
}
