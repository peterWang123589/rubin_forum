<template>
  <div class="space-y-4">
    <!-- Sort Bar -->
    <div class="flex items-center gap-2">
      <button
        v-for="s in sortOptions"
        :key="s.value"
        class="px-3 py-1.5 text-sm rounded-lg transition"
        :class="
          sort === s.value
            ? 'bg-frog-light/20 text-frog-light'
            : 'text-cream/60 hover:text-cream hover:bg-frog/10'
        "
        @click="sort = s.value"
      >
        {{ s.label }}
      </button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center py-10 text-cream/50">加载中...</div>

    <!-- Empty State -->
    <div v-else-if="posts.length === 0" class="text-center py-10 text-cream/50">
      暂无文章
    </div>

    <!-- Post List -->
    <div v-else class="space-y-3">
      <PostCard
        v-for="post in posts"
        :key="post.id"
        :post="post"
        :is-owner="isOwner"
        @delete="handleDelete"
      />
    </div>

    <!-- Load More -->
    <div v-if="hasMore && !loading" class="text-center pt-4">
      <button
        class="px-4 py-2 text-sm text-frog-light border border-frog/40 rounded-lg hover:bg-frog/10 transition"
        @click="loadMore"
      >
        加载更多
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted } from "vue";
import PostCard from "./PostCard.vue";
import { listUserPosts, deletePost, type PostItem } from "@/api/posts";
import { useToast } from "@/composables/useToast";

const props = defineProps<{
  userId: number;
  isOwner: boolean;
}>();

const { show } = useToast();

const sortOptions = [
  { value: "latest" as const, label: "最新" },
  { value: "hot" as const, label: "最热" },
];

const sort = ref<"latest" | "hot">("latest");
const posts = ref<PostItem[]>([]);
const loading = ref(false);
const page = ref(1);
const pageSize = 10;
const total = ref(0);

const hasMore = computed(() => posts.value.length < total.value);

const fetchPosts = async (reset = false) => {
  if (reset) {
    page.value = 1;
    posts.value = [];
  }

  loading.value = true;
  try {
    const data = await listUserPosts(props.userId, {
      page: page.value,
      pageSize,
      sort: sort.value,
    });
    if (reset) {
      posts.value = data.items;
    } else {
      posts.value.push(...data.items);
    }
    total.value = data.total;
  } catch (err: any) {
    show(err?.response?.data?.message || "加载失败", "error");
  } finally {
    loading.value = false;
  }
};

const loadMore = () => {
  page.value++;
  fetchPosts(false);
};

const handleDelete = async (id: number) => {
  try {
    await deletePost(id);
    posts.value = posts.value.filter((p) => p.id !== id);
    total.value--;
    show("删除成功", "success");
  } catch (err: any) {
    show(err?.response?.data?.message || "删除失败", "error");
  }
};

// Watch sort change
watch(sort, () => fetchPosts(true));

// Watch userId change
watch(
  () => props.userId,
  () => fetchPosts(true),
  { immediate: true }
);

import { computed } from "vue";
</script>
