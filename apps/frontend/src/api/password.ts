import http from "./http";

export function requestReset(email: string) {
  return http.post("/auth/forgot", { email }).then((r) => r.data);
}

export function confirmReset(token: string, newPassword: string) {
  return http.post("/auth/reset", { token, newPassword }).then((r) => r.data);
}
