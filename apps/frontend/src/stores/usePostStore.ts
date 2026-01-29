import { defineStore } from "pinia";
import { ref } from "vue";
import type { PostItem, PostPayload } from "@/api/posts";
import { createPost, updatePost, fetchPost, listPosts } from "@/api/posts";

export const usePostStore = defineStore("post", () => {
  const current = ref<PostItem | null>(null);
  const list = ref<PostItem[]>([]);
  const total = ref(0);

  async function create(payload: PostPayload) {
    current.value = await createPost(payload);
    return current.value;
  }

  async function update(id: number, payload: Partial<PostPayload>) {
    current.value = await updatePost(id, payload);
    return current.value;
  }

  async function fetch(id: number) {
    current.value = await fetchPost(id);
    return current.value;
  }

  async function fetchList(params: any) {
    const data = await listPosts(params);
    list.value = data.items;
    total.value = data.total;
    return data;
  }

  return { current, list, total, create, update, fetch, fetchList };
});
