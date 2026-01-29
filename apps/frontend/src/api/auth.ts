import http from "./http";

export interface AuthResponse {
  user: { id: number; email: string; username: string };
  accessToken: string;
  refreshToken: string;
}

export function login(account: string, password: string) {
  return http.post<AuthResponse>("/auth/login", { account, password }).then((r) => r.data);
}

export function register(email: string, username: string, password: string) {
  return http.post<AuthResponse>("/auth/register", { email, username, password }).then((r) => r.data);
}

export function refresh(refreshToken: string) {
  return http.post<AuthResponse>("/auth/refresh", { refreshToken }).then((r) => r.data);
}
