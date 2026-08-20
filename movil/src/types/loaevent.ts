export type LoanEvent = {
  id: string;
  loan_id: number;
  event_type: string;
  source?: string;
  note?: string;
  created_at?: string;
};