import { http } from "./http";

export async function loginApi(username, password) {
  const { data } = await http.post("/api/auth/login/", { username, password });
  return data;
}