import { describe, it, expect } from "vitest";
import { getThread, listThreads, sendMessage } from "./api";

describe("mock api", () => {
  it("returns threads", async () => {
    const data = await listThreads();
    expect(data.length).toBeGreaterThan(0);
  });

  it("gets thread by id", async () => {
    const thread = await getThread(101);
    expect(thread?.id).toBe(101);
  });

  it("sends message", async () => {
    const msg = await sendMessage(1, "hello");
    expect(msg.content).toBe("hello");
  });
});
