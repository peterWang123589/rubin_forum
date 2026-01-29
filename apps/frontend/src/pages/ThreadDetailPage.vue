<template>
  <div class="flex gap-6" v-if="post">
    <!-- Main Content Area -->
    <div class="flex-1 min-w-0 space-y-4">
      <div
        class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-4 space-y-3"
      >
        <div class="text-2xl font-bold">{{ post.title }}</div>
        <div class="flex flex-wrap items-center gap-2 text-sm text-cream/80">
          <span class="rounded-full bg-frog/40 px-2 py-1"
            >分类：{{ categoryName }}</span
          >
          <span
            v-for="tag in tagNames"
            :key="tag"
            class="rounded-full bg-frog-light/20 text-frog-light px-2 py-1"
          >
            #{{ tag }}
          </span>
          <span class="text-cream/60">时间：{{ displayTime }}</span>
        </div>
        <img
          v-if="post.coverUrl"
          :src="post.coverUrl"
          alt="cover"
          class="w-full rounded-2xl shadow-lg max-h-[360px] object-cover"
        />
        <div
          ref="contentRef"
          class="prose prose-invert max-w-none prose-content"
          v-html="post.content"
        ></div>
        <div v-if="post.attachments?.length" class="space-y-2">
          <div class="text-sm text-cream/80">附件</div>
          <ul class="list-disc pl-5 text-sm">
            <li v-for="(att, idx) in post.attachments" :key="idx">
              <a
                class="text-frog-light hover:underline"
                :href="att.url"
                target="_blank"
                >{{ att.name }}</a
              >
            </li>
          </ul>
        </div>
      </div>

      <!-- Comment Section -->
      <div class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-4">
        <CommentList
          :postId="post.id"
          :postAuthorId="post.authorId || post.author?.id"
          :highlightCommentId="highlightId"
          :rootCommentId="rootId"
          @highlighted="onHighlighted"
        />
      </div>
    </div>

    <!-- Sidebar -->
    <!-- Sidebar -->
    <div class="hidden lg:block w-[280px] flex-shrink-0 space-y-4">
      <!-- Author Card (scrolls with page) -->
      <AuthorCard
        :author="post.author"
        :is-owner="isOwner"
        @follow="handleFollow"
        @message="handleMessage"
      />

      <!-- Sticky TOC -->
      <div
        class="sticky top-[120px] max-h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar"
      >
        <TableOfContents
          :content="post.content"
          content-selector=".prose-content"
        />
      </div>
    </div>
  </div>
  <div v-else class="text-cream/70">加载中...</div>
</template>

<script setup lang="ts">
import { onMounted, computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import dayjs from "dayjs";
import { usePostStore } from "@/stores/usePostStore";
import { useMetaStore } from "@/stores/useMetaStore";
import { useUserStore } from "@/stores/useUserStore";
import CommentList from "@/components/comments/CommentList.vue";
import AuthorCard from "@/components/article/AuthorCard.vue";
import TableOfContents from "@/components/article/TableOfContents.vue";
import { recordHistory } from "@/api/history";

const route = useRoute();
const router = useRouter();
const postStore = usePostStore();
const meta = useMetaStore();
const userStore = useUserStore();
const post = ref<any>(null);
const highlightId = ref<number | undefined>(undefined);
const rootId = ref<number | undefined>(undefined);
const contentRef = ref<HTMLElement | null>(null);

// Only set highlight on initial load
onMounted(async () => {
  // Capture params before clearing
  highlightId.value = Number(route.query.highlightCommentId) || undefined;
  rootId.value = Number(route.query.rootCommentId) || undefined;

  post.value = await postStore.fetch(Number(route.params.id));
  if (post.value) {
    console.log("[ThreadDetail] Reporting history for post:", post.value.id);
    recordHistory(post.value.id)
      .then(() => console.log("[ThreadDetail] History recorded successfully"))
      .catch((e) =>
        console.error("[ThreadDetail] Failed to record history:", e)
      );
  }
});

// Clear URL params after highlighting to prevent re-scroll on refresh
function onHighlighted() {
  if (route.query.highlightCommentId) {
    router.replace({
      path: route.path,
      query: {},
    });
    // Also clear local refs
    highlightId.value = undefined;
    rootId.value = undefined;
  }
}

// Handle message to author
const handleMessage = () => {
  if (post.value?.author?.id) {
    router.push(`/messages/${post.value.author.id}`);
  }
};

const handleFollow = () => {
  // TODO: Implement follow logic
  console.log("Follow author:", post.value?.author?.id);
};

// Check if current user is the author
const isOwner = computed(() => {
  if (!post.value?.author?.id || !userStore.current?.id) return false;
  return post.value.author.id === userStore.current.id;
});

const categoryName = computed(
  () =>
    meta.categories.find((c) => c.id === post.value?.categoryId)?.name || "全部"
);
const tagNames = computed(() =>
  (post.value?.tagIds || [])
    .map((id: number) => meta.tags.find((t) => t.id === id)?.name)
    .filter(Boolean)
);
const displayTime = computed(() =>
  post.value?.createdAt
    ? dayjs(post.value.createdAt).format("YYYY-MM-DD HH:mm")
    : ""
);
</script>

<style>
/* Import shared prose styles for content rendering */
@import "@/styles/prose.css";
</style>
