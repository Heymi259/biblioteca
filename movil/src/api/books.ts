import { http } from "./http";
import type { Paginated } from "../types/drf";
import type { Book } from "../types/book";

export async function listBooksApi(): Promise<Paginated<Book> | Book[]> {
  const { data } = await http.get<Paginated<Book> | Book[]>("/api/books/");
  return data;
}