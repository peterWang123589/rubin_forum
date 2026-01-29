import { defineStore } from "pinia";
import { ref } from "vue";
import type { Category } from "@/api/categories";
import type { Tag } from "@/api/tags";
import { listCategories } from "@/api/categories";
import { listTags, createTag } from "@/api/tags";

export const useMetaStore = defineStore("meta", () => {
  const categories = ref<Category[]>([]);
  const tags = ref<Tag[]>([]);

  async function fetchCategories(force = false) {
    if (!force && categories.value.length > 0) return;
    categories.value = await listCategories();
  }

  async function fetchTags() {
    tags.value = await listTags();
  }

  async function addTag(name: string) {
    const slug = name.trim().toLowerCase().replace(/\s+/g, "-");
    const tag = await createTag(name, slug);
    tags.value.push(tag);
    return tag;
  }

  return { categories, tags, fetchCategories, fetchTags, addTag };
});
