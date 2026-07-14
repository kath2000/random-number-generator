export type GeneratorMode = 'classic' | 'list' | 'dice' | 'coin';

export interface ClassicConfig {
  min: number;
  max: number;
  count: number;
  allowDuplicates: boolean;
  sortMode: 'none' | 'asc' | 'desc';
  exclusions: string; // comma-separated list of numbers
}

export interface ListConfig {
  rawText: string;
  pickCount: number;
  drawWithoutReplacement: boolean;
}

export type DiceType = 4 | 6 | 8 | 10 | 12 | 20 | 100;

export interface DiceGroup {
  type: DiceType;
  count: number;
}

export interface HistoryItem {
  id: string;
  timestamp: string; // serialized ISO string
  mode: GeneratorMode;
  title: string; // e.g., "Classic Range (1 - 100)"
  results: (number | string)[];
  summaryText: string; // e.g., "Picked 3 numbers. Average: 52.3"
  isFavorite?: boolean;
}
