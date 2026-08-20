import { http } from "./http";

export async function listBooksApi() {
  const { data } = await http.get("/api/books/");
  return data.results ?? data;
}