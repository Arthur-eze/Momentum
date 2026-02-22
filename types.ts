
export interface TimeSlot {
  id: string;
  name: string;
  color: string;
}

export interface TimeEntry {
  id: string;
  slotId: string;
  timestamp: number; // Date.now()
  note?: string;
}

export interface DailyData {
  date: string; // YYYY-MM-DD
  [key: string]: number | string; // slotId -> hours since midnight
}

export interface AnalysisResult {
  summary: string;
  patterns: string[];
  recommendations: string[];
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  isUnlocked: boolean;
}
