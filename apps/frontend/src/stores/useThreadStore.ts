import { defineStore } from "pinia";
import { ref } from "vue";
import type { Thread, Comment } from "@rubin-types/core";
import { getThread, listComments, listThreads } from "@/mocks/api";

export const useThreadStore = defineStore("thread", () => {
  const items = ref<Thread[]>([]);
  const current = ref<Thread | undefined>();
  const commentList = ref<Comment[]>([]);
  const loading = ref(false);

  async function fetchThreads() {
    loading.value = true;
    items.value = await listThreads();
    loading.value = false;
  }

  async function fetchThread(id: number | string) {
    current.value = await getThread(id);
  }

  async function fetchComments(id: number | string) {
    commentList.value = await listComments(id);
  }

  return { items, current, commentList, loading, fetchThreads, fetchThread, fetchComments };
});
