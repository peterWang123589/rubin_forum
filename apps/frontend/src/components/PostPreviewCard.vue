<template>
  <UiCard
    class="relative overflow-hidden bg-frog-dark/80 border border-frog/40 hover:border-frog-light/80 transition rounded-2xl p-4"
  >
    <div
      class="absolute -right-4 -bottom-4 w-20 h-20 bg-frog-light/10 blur-2xl rounded-full pointer-events-none"
    ></div>
    <div class="flex gap-4">
      <div class="flex-1 flex flex-col gap-2 min-w-0">
        <RouterLink
          :to="`/threads/${post.id}`"
          class="text-lg font-bold block hover:text-frog-light"
        >
          {{ post.title }}
        </RouterLink>
        <div class="text-xs text-cream/70">
          {{ fromNow }} · {{ dateFormatted }}
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs text-cream/70">
          <span
            v-for="tag in tagNames"
            :key="tag"
            class="rounded-full bg-frog-light/20 px-2 py-1 text-frog-dark"
          >
            #{{ tag }}
          </span>
        </div>
        <p class="text-sm text-cream/80 line-clamp-2" v-html="excerpt"></p>
        <div class="flex items-center gap-2 text-xs text-cream/70 mt-2">
          <div
            class="w-8 h-8 rounded-full bg-frog-light/30 border border-frog/50 flex items-center justify-center text-frog-dark font-bold"
          >
            {{ avatarText }}
          </div>
          <span>作者：{{ authorName }}</span>
        </div>
      </div>

      <!-- 右侧：封面图和互动信息 -->
      <div class="flex-shrink-0 w-40 flex flex-col items-end justify-between">
        <div
          class="w-full rounded-xl overflow-hidden bg-frog-dark/50"
          :class="post.coverUrl ? 'h-32' : 'h-0'"
        >
          <img
            v-if="post.coverUrl"
            :src="post.coverUrl"
            :alt="post.title"
            class="w-full h-full object-cover"
          />
        </div>
        <div class="flex items-center gap-3 text-xs text-cream/70">
          <span class="inline-flex items-center gap-1"> 👍 0 </span>
          <span class="inline-flex items-center gap-1"> 💬 0 </span>
          <span class="inline-flex items-center gap-1"> 👁 0 </span>
        </div>
      </div>
    </div>
  </UiCard>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { RouterLink } from "vue-router";
import { UiCard } from "@rubin-ui/core";
import type { PostItem } from "@/api/posts";
import { useMetaStore } from "@/stores/useMetaStore";
import { excerpt as excerptFn } from "@rubin-utils/core";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);

const props = defineProps<{ post: PostItem }>();
const meta = useMetaStore();

const categoryName = computed(
  () =>
    meta.categories.find((c) => c.id === props.post.categoryId)?.name || "全部"
);

const tagNames = ref<string[]>([]);
watch(
  () => [props.post.tagIds, meta.tags] as const,
  ([ids, tags]) => {
    console.log("post", props.post);
    tagNames.value = (ids || [])
      .map((id) => tags.find((t) => t.id === id)?.name)
      .filter(Boolean) as string[];
  },
  { immediate: true }
);
const excerpt = computed(() =>
  excerptFn(props.post.content.replace(/<[^>]+>/g, ""), 120)
);
const displayTime = computed(() =>
  dayjs(props.post.createdAt).format("YYYY-MM-DD HH:mm")
);
const avatarText = computed(
  () => props.post.author?.username?.charAt(0)?.toUpperCase() || "U"
);
const authorName = computed(() => props.post.author?.username || "匿名用户");
const fromNow = computed(() => dayjs(props.post.createdAt).fromNow());
const dateFormatted = computed(() =>
  dayjs(props.post.createdAt).format("YYYY-MM-DD")
);
</script>
