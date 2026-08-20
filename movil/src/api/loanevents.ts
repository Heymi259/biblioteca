import { http } from "./http";
import type { LoanEvent } from "../types/loanEvent";
import type { Paginated } from "../types/drf";

export type LoanEventCreatePayload = {
  loan_id: number;
  event_type: string;
  source?: string;
  note?: string;
};

export async function listLoanEventsApi(): Promise<Paginated<LoanEvent> | LoanEvent[]> {
  const { data } = await http.get<Paginated<LoanEvent> | LoanEvent[]>("/api/loan-events/");
  return data;
}

export async function createLoanEventApi(payload: LoanEventCreatePayload): Promise<LoanEvent> {
  const { data } = await http.post<LoanEvent>("/api/loan-events/", payload);
  return data;
}