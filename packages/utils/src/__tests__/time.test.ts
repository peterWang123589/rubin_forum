import { describe, it, expect, vi } from "vitest";
import { formatDate, isToday, isYesterday, timeAgo } from "../time";

vi.setSystemTime(new Date("2024-01-02T12:00:00Z"));

describe("time utils", () => {
  it("formats date", () => {
    expect(formatDate("2024-01-01T00:00:00Z", "YYYY-MM-DD"))
      .toBe("2024-01-01");
  });

  it("detects today and yesterday", () => {
    expect(isToday("2024-01-02T08:00:00Z")).toBe(true);
    expect(isYesterday("2024-01-01T23:59:00Z")).toBe(true);
  });

  it("produces relative time", () => {
    expect(timeAgo("2024-01-02T11:00:00Z")).toBe("an hour ago");
  });
});
