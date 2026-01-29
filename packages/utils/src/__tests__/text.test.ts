import { describe, it, expect } from "vitest";
import { clampNumber, excerpt, truncate } from "../text";

describe("text utils", () => {
  it("truncates with suffix", () => {
    expect(truncate("hello world", 5)).toBe("hello...");
  });

  it("clamps numbers", () => {
    expect(clampNumber(10, 0, 5)).toBe(5);
    expect(clampNumber(-3, 0, 5)).toBe(0);
  });

  it("builds excerpt", () => {
    expect(excerpt("A    long    text", 6)).toBe("A long...");
  });
});
