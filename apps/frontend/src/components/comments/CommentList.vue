<template>
  <div class="space-y-6">
    <!-- Floating Comment Panel for Sub-comment Highlighting -->
    <Teleport to="body">
      <div
        v-if="floatingPanel.visible"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
      >
        <!-- Backdrop -->
        <div
          class="absolute inset-0 bg-black/60 backdrop-blur-sm"
          @click="closeFloatingPanel"
        ></div>

        <!-- Panel -->
        <div
          class="relative bg-[#161b22] border border-emerald-500/30 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden animate-slide-up"
        >
          <!-- Header -->
          <div
            class="flex items-center justify-between px-6 py-4 border-b border-gray-700"
          >
            <h3 class="text-lg font-bold text-white flex items-center gap-2">
              <span class="text-emerald-400">💬</span>
              相关评论
            </h3>
            <button
              @click="closeFloatingPanel"
              class="text-gray-400 hover:text-white transition-colors p-1"
            >
              <svg
                class="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                ></path>
              </svg>
            </button>
          </div>

          <!-- Content -->
          <div class="p-6 overflow-y-auto max-h-[60vh]">
            <div v-if="floatingPanel.rootComment" class="space-y-4">
              <!-- Root Comment -->
              <div class="bg-[#1c2128] rounded-xl p-4 border border-gray-700">
                <div class="flex items-start gap-3">
                  <img
                    :src="
                      floatingPanel.rootComment.author?.avatarUrl ||
                      '/default-avatar.png'
                    "
                    class="w-10 h-10 rounded-full border border-gray-600"
                    alt="avatar"
                  />
                  <div class="flex-1">
                    <div class="flex items-center gap-2 mb-1">
                      <span class="font-bold text-white">{{
                        floatingPanel.rootComment.author?.username
                      }}</span>
                      <span class="text-xs text-gray-500">{{
                        formatPanelDate(floatingPanel.rootComment.createdAt)
                      }}</span>
                    </div>
                    <div
                      class="text-gray-300"
                      v-html="floatingPanel.rootComment.content"
                    ></div>
                  </div>
                </div>

                <!-- Replies -->
                <div
                  v-if="floatingPanel.replies.length > 0"
                  class="mt-4 ml-12 space-y-3"
                >
                  <div
                    v-for="reply in floatingPanel.replies"
                    :key="reply.id"
                    :id="`panel-reply-${reply.id}`"
                    class="bg-[#0d1117] rounded-lg p-3 border transition-all"
                    :class="
                      reply.id === floatingPanel.highlightId
                        ? 'border-red-500 bg-red-500/10 comment-highlight-panel'
                        : 'border-gray-800'
                    "
                  >
                    <div class="flex items-start gap-2">
                      <img
                        :src="reply.author?.avatarUrl || '/default-avatar.png'"
                        class="w-6 h-6 rounded-full border border-gray-700"
                        alt="avatar"
                      />
                      <div class="flex-1">
                        <div class="flex items-center gap-2 mb-1">
                          <span class="font-medium text-white text-sm">{{
                            reply.author?.username
                          }}</span>
                          <span
                            v-if="reply.replyToUser"
                            class="text-gray-500 text-xs"
                          >
                            回复 @{{ reply.replyToUser.username }}
                          </span>
                          <span class="text-xs text-gray-600">{{
                            formatPanelDate(reply.createdAt)
                          }}</span>
                        </div>
                        <div
                          class="text-gray-300 text-sm"
                          v-html="reply.content"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer -->
          <div class="px-6 py-3 border-t border-gray-700 bg-[#0d1117]">
            <p class="text-xs text-gray-500 text-center">
              点击外部或按 ESC 关闭
            </p>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Header -->
    <div class="flex items-center justify-between mb-6" ref="commentHeader">
      <h3 class="text-lg font-bold text-cream flex items-center gap-2">
        评论
        <span class="text-sm font-normal text-cream/40">{{
          totalAllCount
        }}</span>
      </h3>

      <div class="flex items-center gap-4 text-sm text-cream/50">
        <button
          class="hover:text-emerald-400 transition-colors text-emerald-400 font-medium"
        >
          最热
        </button>
        <div class="w-[1px] h-3 bg-frog/30"></div>
        <button class="hover:text-emerald-400 transition-colors">最新</button>
      </div>
    </div>

    <!-- Main Editor -->
    <div class="mb-8">
      <CommentEditor @submit="handleMainSubmit" />
    </div>

    <!-- List -->
    <div class="space-y-8">
      <CommentItem
        v-for="comment in comments"
        :key="comment.id"
        :ref="(el) => setCommentRef(comment.id, el)"
        :comment="comment"
        :postAuthorId="postAuthorId"
        :id="`comment-${comment.id}`"
        @reply="handleReply"
        @deleted="handleDeleted"
        @pinned="handlePinned"
      />
    </div>

    <!-- Empty State -->
    <div v-if="comments.length === 0" class="py-20 text-center text-cream/30">
      暂无评论，快来抢沙发吧~
    </div>

    <!-- Pagination -->
    <div v-if="total > 20" class="flex justify-center pt-8 pb-4">
      <div class="flex gap-2">
        <button
          @click="changePage(page - 1)"
          :disabled="page === 1"
          class="w-8 h-8 rounded-lg flex items-center justify-center border border-frog/20 text-cream/40 hover:border-emerald-400 hover:text-emerald-400 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          &lt;
        </button>

        <button
          v-for="p in displayedPages"
          :key="p"
          @click="changePage(p)"
          :class="[
            'w-8 h-8 rounded-lg flex items-center justify-center transition-all text-sm',
            page === p
              ? 'bg-emerald-500 text-frog-darker font-bold shadow-lg shadow-emerald-500/20'
              : 'border border-frog/20 text-cream/40 hover:border-emerald-400 hover:text-emerald-400',
          ]"
        >
          {{ p }}
        </button>

        <button
          @click="changePage(page + 1)"
          :disabled="page * limit >= total"
          class="w-8 h-8 rounded-lg flex items-center justify-center border border-frog/20 text-cream/40 hover:border-emerald-400 hover:text-emerald-400 transition-all text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          &gt;
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed, nextTick } from "vue";
import type { Comment } from "@/types/comment";
import CommentItem from "./CommentItem.vue";
import CommentEditor from "./CommentEditor.vue";
import { getComments, createComment, getReplies } from "@/api/comments";
import http from "@/api/http";
import { useToast } from "@/composables/useToast";

const props = defineProps<{
  postId: number;
  postAuthorId: number;
  highlightCommentId?: number;
  rootCommentId?: number;
}>();

const emit = defineEmits<{
  (e: "highlighted"): void;
}>();

// Store refs to CommentItem components for sub-comment expand
const commentRefs = ref<Record<number, any>>({});

function setCommentRef(id: number, el: any) {
  if (el) {
    commentRefs.value[id] = el;
  }
}

const comments = ref<Comment[]>([]);
const commentHeader = ref<HTMLElement | null>(null);
const total = ref(0);
const totalAllCount = ref(0);
const page = ref(1);
const limit = ref(20);
const loading = ref(false);
const toast = useToast();

// Floating panel state
const floatingPanel = ref<{
  visible: boolean;
  rootComment: Comment | null;
  replies: Comment[];
  highlightId: number | null;
}>({
  visible: false,
  rootComment: null,
  replies: [],
  highlightId: null,
});

function closeFloatingPanel() {
  floatingPanel.value.visible = false;
  floatingPanel.value.rootComment = null;
  floatingPanel.value.replies = [];
  floatingPanel.value.highlightId = null;
  emit("highlighted");
}

function formatPanelDate(date: string) {
  if (!date) return "";
  const d = new Date(date);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  return d.toLocaleDateString("zh-CN");
}

// ESC key handler
function handleEscKey(e: KeyboardEvent) {
  if (e.key === "Escape" && floatingPanel.value.visible) {
    closeFloatingPanel();
  }
}

onMounted(() => {
  if (props.postId) {
    fetchComments();
  }
  window.addEventListener("keydown", handleEscKey);
});

async function fetchComments() {
  loading.value = true;
  try {
    // If highlightCommentId is present, we should try to find which page it is on,
    // OR just load the first page and if it's there scroll to it.
    // For V1, let's just load page 1.
    // Ideally backend should return the page number for a specific comment, but that's complex
    // given pagination is on root comments.
    // If it's a sub-comment, we need its root's page.

    // For now, assume it's on page 1 for simplicity or simple chronological order.

    const res = await getComments({
      postId: props.postId,
      page: page.value,
      limit: limit.value,
    });
    comments.value = res.items;
    total.value = res.total;
    totalAllCount.value = res.totalAll || res.total;

    // Handle Highlighting after fetch
    if (props.highlightCommentId) {
      // Wait for DOM to render
      setTimeout(async () => {
        await handleHighlighting();
      }, 600);
    }
  } catch (error) {
    console.error(error);
    toast.show("获取评论失败", "error");
  } finally {
    loading.value = false;
  }
}

// Simplified highlighting logic:
// 1. Try to find the target element directly (either comment-X or reply-X)
// 2. If found → scroll + highlight
// 3. If NOT found AND it's a sub-comment → show floating panel
async function handleHighlighting() {
  const highlightId = props.highlightCommentId;
  if (!highlightId) return;

  console.log("[Highlight] Looking for comment ID:", highlightId);

  // Step 1: Try to find the element directly (check both formats)
  let targetEl = document.getElementById(`comment-${highlightId}`);
  if (!targetEl) {
    targetEl = document.getElementById(`reply-${highlightId}`);
  }

  console.log("[Highlight] Direct search result:", targetEl);

  // Step 2: If found, scroll and highlight
  if (targetEl) {
    targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
    targetEl.classList.add("comment-highlight");

    setTimeout(() => {
      targetEl?.classList.remove("comment-highlight");
    }, 4000);

    emit("highlighted");
    console.log("[Highlight] Success! Element highlighted.");
    return;
  }

  // Step 3: Not found - check if it's a sub-comment (has rootCommentId)
  if (props.rootCommentId) {
    console.log(
      "[Highlight] Element not found, showing floating panel for sub-comment..."
    );

    try {
      // Fetch root comment and its replies
      const rootCommentRes = await http.get(`/comments/${props.rootCommentId}`);
      const rootComment = rootCommentRes.data;

      if (rootComment) {
        const repliesRes = await getReplies(props.rootCommentId, 1, 100);

        // Show floating panel
        floatingPanel.value = {
          visible: true,
          rootComment: rootComment,
          replies: repliesRes.items,
          highlightId: highlightId,
        };

        // Scroll to target in panel after render
        await nextTick();
        setTimeout(() => {
          const panelEl = document.getElementById(`panel-reply-${highlightId}`);
          if (panelEl) {
            panelEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }, 300);

        console.log("[Highlight] Floating panel shown.");
        return;
      }
    } catch (e) {
      console.error("[Highlight] Failed to fetch for floating panel:", e);
    }
  }

  // Step 4: Still not found and not a sub-comment - show error
  console.warn("[Highlight] Could not find target comment");
  toast.show("未找到目标评论", "error");
}

async function handleMainSubmit(content: string) {
  try {
    const newComment = await createComment({
      postId: props.postId,
      content,
    });
    comments.value.unshift(newComment);
    total.value++; // Root count +1
    totalAllCount.value++; // Total count +1
    toast.show("评论发表成功", "success");
  } catch (error) {
    console.error(error);
    toast.show("评论发表失败", "error");
  }
}

function handleReply(target: Comment) {
  console.log("Reply to:", target);
}

const handleDeleted = (commentId: number) => {
  // If we delete a root comment, update both counts
  const idx = comments.value.findIndex((c) => c.id === commentId);
  if (idx !== -1) {
    comments.value.splice(idx, 1);
    total.value--; // Root deleted
  }
  totalAllCount.value--; // Total count decreases (assumes cascading delete on server)
};

const handlePinned = (commentId: number) => {
  const target = comments.value.find((c) => c.id === commentId);
  if (!target) return;

  // Logic: Toggle pin (Multi-pin supported)
  target.isTop = !target.isTop;
  // Optimistic Update: Set pinnedAt so sorting works immediately
  target.pinnedAt = target.isTop ? new Date().toISOString() : undefined;

  // Re-sort:
  comments.value.sort((a, b) => {
    // 1. Pinned always on top
    if (a.isTop && !b.isTop) return -1;
    if (!a.isTop && b.isTop) return 1;

    // 2. If both pinned, sort by pinnedAt DESC (LIFO)
    if (a.isTop && b.isTop) {
      const timeA = a.pinnedAt ? new Date(a.pinnedAt).getTime() : 0;
      const timeB = b.pinnedAt ? new Date(b.pinnedAt).getTime() : 0;
      // If timestamps differ, use them
      if (timeA !== timeB) return timeB - timeA;
      // Fallback to ID DESC if same time or missing
      return b.id - a.id;
    }

    // 3. Normal sort (Newest First = ID Descending)
    return b.id - a.id;
  });
};

onMounted(() => {
  if (props.postId) {
    fetchComments();
  }
});

const displayedPages = computed(() => {
  const pageCount = Math.ceil(total.value / limit.value);
  const current = page.value;
  const delta = 2; // Show 2 pages around current
  const range = [] as number[];

  for (
    let i = Math.max(2, current - delta);
    i <= Math.min(pageCount - 1, current + delta);
    i++
  ) {
    range.push(i);
  }

  if (current - delta > 2) range.unshift(-1); // Indicator for ...
  if (current + delta < pageCount - 1) range.push(-1); // Indicator for ...

  const result = [1];
  if (pageCount > 1) {
    const pages = new Set([1, pageCount]);
    for (
      let i = Math.max(1, current - 2);
      i <= Math.min(pageCount, current + 2);
      i++
    ) {
      pages.add(i);
    }
    return Array.from(pages).sort((a, b) => a - b);
  }
  return result;
});

function changePage(p: number) {
  if (p < 1 || p > Math.ceil(total.value / limit.value)) return;
  page.value = p;
  fetchComments();
  fetchComments();
  // Scroll to comment header instead of top of page
  if (commentHeader.value) {
    commentHeader.value.scrollIntoView({ behavior: "smooth" });
  }
}

watch(
  () => props.postId,
  (newId) => {
    if (newId) {
      page.value = 1;
      fetchComments();
    }
  }
);
</script>

<style>
/* Highlight style - elegant red border with subtle animation */
.comment-highlight {
  border: 2px solid #ef4444 !important;
  border-radius: 12px !important;
  background: linear-gradient(
    135deg,
    rgba(239, 68, 68, 0.08),
    rgba(239, 68, 68, 0.03)
  ) !important;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.15),
    0 4px 12px rgba(239, 68, 68, 0.1) !important;
  animation: highlight-pulse 2s ease-in-out;
  transition: all 0.3s ease;
}

@keyframes highlight-pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.4),
      0 4px 12px rgba(239, 68, 68, 0.1);
  }
  50% {
    box-shadow: 0 0 0 8px rgba(239, 68, 68, 0),
      0 4px 16px rgba(239, 68, 68, 0.2);
  }
  100% {
    box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.15),
      0 4px 12px rgba(239, 68, 68, 0.1);
  }
}

/* Floating panel slide-up animation */
.animate-slide-up {
  animation: slide-up 0.3s ease-out;
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Panel highlight for target comment */
.comment-highlight-panel {
  animation: panel-pulse 2s ease-in-out;
}

@keyframes panel-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 2px rgba(239, 68, 68, 0.3);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(239, 68, 68, 0.1);
  }
}
</style>
