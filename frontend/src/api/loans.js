import { http } from "./http";

export async function listLoansApi() {
  const { data } = await http.get("/api/loans/");
  return data.results ?? data;
}

export async function createLoanApi(payload) {
  const { data } = await http.post("/api/loans/", payload);
  return data;
}