export type Operation =
  | 'add'
  | 'subtract'
  | 'multiply'
  | 'divide'
  | 'power'
  | 'sqrt'
  | 'percent';

export interface CalculateRequest {
  operation: Operation;
  a: number;
  b?: number;
}

export interface CalculateResponse {
  result: number;
  operation: string;
  expression: string;
}

export interface HistoryEntry {
  id: string;
  expression: string;
  result: number;
  timestamp: number;
}
