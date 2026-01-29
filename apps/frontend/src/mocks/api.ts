import { threads, comments, conversations, dmMessages, users } from "./data";
import type { DMMessage, Thread } from "@rubin-types/core";

function delay<T>(data: T, ms = 200): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), ms));
}

export function listThreads(): Promise<Thread[]> {
  return delay(threads);
}

export function getThread(id: number | string): Promise<Thread | undefined> {
  return delay(threads.find((t) => String(t.id) === String(id)));
}

export function listComments(threadId: number | string) {
  return delay(comments.filter((c) => String(c.threadId) === String(threadId)));
}

export function listConversations() {
  return delay(conversations);
}

export function listDmMessages(conversationId: number | string) {
  return delay(dmMessages.filter((m) => String(m.conversationId) === String(conversationId)));
}

export function sendMessage(conversationId: number | string, content: string) {
  const sender = users[0];
  const newMsg: DMMessage = {
    id: Date.now(),
    conversationId,
    sender,
    content,
    createdAt: "just now",
  };
  dmMessages.push(newMsg);
  return delay(newMsg, 100);
}

export function listHotRegions() {
  return delay(threads.slice(0, 3));
}
