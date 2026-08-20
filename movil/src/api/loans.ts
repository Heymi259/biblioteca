import { http } from "./http";
import type { Paginated } from "../types/drf";
import type { Loan } from "../types/loan";

export async function listLoansApi(): Promise<Paginated<Loan> | Loan[]> {
  const { data } = await http.get<Paginated<Loan> | Loan[]>("/api/loans/");
  return data;
}