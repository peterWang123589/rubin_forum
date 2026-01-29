<template>
  <div class="grid gap-6">
    <section>
      <div class="text-xl font-bold mb-3">首页</div>
      <div class="grid grid-cols-3 gap-4">
        <CategoryCard title="Code" description="编程/自动化/分享案例" />
        <CategoryCard title="艺术" description="绘画/手作/灵感" />
        <CategoryCard title="技术" description="工具/硬件/科普" />
      </div>
    </section>
    <section>
      <div class="flex items-center justify-between mb-3">
        <div class="text-xl font-bold">最新帖子</div>
      </div>
      <div class="space-y-3">
        <PostPreviewCard v-for="item in posts" :key="item.id" :post="item" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import CategoryCard from "@/components/CategoryCard.vue";
import PostPreviewCard from "@/components/PostPreviewCard.vue";
import { usePostStore } from "@/stores/usePostStore";
import { useMetaStore } from "@/stores/useMetaStore";

const postStore = usePostStore();
const meta = useMetaStore();
const posts = ref<any[]>([]);

onMounted(async () => {
  // 加载分类和标签
  await Promise.all([meta.fetchCategories(), meta.fetchTags()]);
  // 加载帖子列表
  console.log(meta.categories, meta.tags);
  const data = await postStore.fetchList({ page: 1, pageSize: 10 });
  posts.value = data.items || [];
});
</script>
