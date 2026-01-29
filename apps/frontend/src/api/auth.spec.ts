import { describe, it, expect, vi } from "vitest";
import * as authApi from "./auth";
import http from "./http";

vi.mock("./http", () => ({
  default: {
    post: vi.fn().mockResolvedValue({ data: { user: { id: 1 }, accessToken: "a", refreshToken: "r" } }),
  },
}));

describe("auth api", () => {
  it("calls login endpoint", async () => {
    const data = await authApi.login("a@b.com", "pass");
    expect(http.post).toHaveBeenCalledWith("/auth/login", { account: "a@b.com", password: "pass" });
    expect(data.accessToken).toBe("a");
  });
});
