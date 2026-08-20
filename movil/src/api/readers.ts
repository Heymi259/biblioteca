import { http } from "./http";
import type { Reader } from "../types/reader";
import type { Paginated } from "../types/drf";

export type ReaderCreatePayload = {
  name: string;
  email: string;
  membership_type: string;
};

export async function listReadersApi(): Promise<Paginated<Reader> | Reader[]> {
  const { data } = await http.get<Paginated<Reader> | Reader[]>("/api/readers/");
  return data;
}

export async function createReaderApi(payload: ReaderCreatePayload): Promise<Reader> {
  const { data } = await http.post<Reader>("/api/readers/", payload);
  return data;
}