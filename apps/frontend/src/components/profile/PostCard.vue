<template>
  <div
    class="post-card rounded-xl border border-frog/30 bg-frog-dark/60 p-4 hover:border-frog/50 transition"
  >
    <!-- Title -->
    <router-link
      :to="`/threads/${post.id}`"
      class="text-lg font-semibold text-cream hover:text-frog-light transition line-clamp-2"
    >
      {{ post.title }}
    </router-link>

    <!-- Summary -->
    <p class="mt-2 text-sm text-cream/70 line-clamp-2">
      {{ summary }}
    </p>

    <!-- Meta Row -->
    <div class="mt-3 flex items-center gap-4 text-xs text-cream/50">
      <span class="flex items-center gap-1">
        <Clock class="w-3.5 h-3.5" />
        {{ timeAgo }}
      </span>
      <span class="flex items-center gap-1">
        <Eye class="w-3.5 h-3.5" />
        {{ post.viewCount || 0 }}
      </span>
      <span class="flex items-center gap-1">
        <ThumbsUp class="w-3.5 h-3.5" />
        {{ post.likeCount || 0 }}
      </span>
      <span class="flex items-center gap-1">
        <MessageSquare class="w-3.5 h-3.5" />
        {{ post.commentCount || 0 }}
      </span>

      <!-- Actions Menu (only for owner) -->
      <div v-if="isOwner" class="ml-auto">
        <DropdownMenuRoot>
          <DropdownMenuTrigger
            class="p-1.5 rounded-lg hover:bg-frog/20 transition text-cream/60 hover:text-cream"
          >
            <MoreHorizontal class="w-4 h-4" />
          </DropdownMenuTrigger>
          <DropdownMenuPortal>
            <DropdownMenuContent
              class="z-50 min-w-[120px] rounded-xl border border-frog/40 bg-frog-dark/95 p-1 shadow-xl"
              :side-offset="5"
            >
              <DropdownMenuItem
                class="flex items-center gap-2 px-3 py-2 text-sm text-cream/90 rounded-lg cursor-pointer hover:bg-frog/20 transition"
                @select="handleEdit"
              >
                <Pencil class="w-4 h-4" />
                编辑
              </DropdownMenuItem>
              <!-- Delete with ConfirmDialog -->
              <ConfirmDialog
                title="删除文章"
                description="确定要删除这篇文章吗？此操作不可恢复。"
                confirm-text="删除"
                cancel-text="取消"
                variant="danger"
                @confirm="handleDeleteConfirm"
              >
                <DropdownMenuItem
                  class="flex items-center gap-2 px-3 py-2 text-sm text-red-400 rounded-lg cursor-pointer hover:bg-red-500/20 transition"
                  @select.prevent
                >
                  <Trash2 class="w-4 h-4" />
                  删除
                </DropdownMenuItem>
              </ConfirmDialog>
            </DropdownMenuContent>
          </DropdownMenuPortal>
        </DropdownMenuRoot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useTimeAgo } from "@vueuse/core";
import {
  DropdownMenuRoot,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
} from "reka-ui";
import {
  Clock,
  Eye,
  ThumbsUp,
  MessageSquare,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-vue-next";
import ConfirmDialog from "@/components/ui/ConfirmDialog.vue";
import type { PostItem } from "@/api/posts";

const props = defineProps<{
  post: PostItem;
  isOwner: boolean;
}>();

const emit = defineEmits<{
  (e: "delete", id: number): void;
}>();

const router = useRouter();

// Generate summary from content (strip HTML tags)
const summary = computed(() => {
  const text = props.post.content
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 120 ? text.slice(0, 120) + "..." : text;
});

// Time ago
const timeAgo = useTimeAgo(new Date(props.post.createdAt));

const handleEdit = () => {
  router.push(`/post/edit/${props.post.id}`);
};

const handleDeleteConfirm = () => {
  emit("delete", props.post.id);
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
