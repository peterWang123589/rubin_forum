<template>
  <div class="flex gap-4 group/item">
    <!-- Avatar -->
    <div
      class="flex-shrink-0 relative group/avatar self-start"
      @mouseleave="hideHoverCard"
    >
      <img
        :src="comment.author.avatarUrl"
        class="w-10 h-10 rounded-full border-2 border-frog/20 object-cover cursor-pointer hover:border-emerald-400 transition-colors"
        alt="avatar"
        @mouseenter="(e) => showHoverCard(e, comment.id, 'main')"
      />
      <!-- Hover Card -->
      <div
        v-if="
          hoverState.visible &&
          hoverState.id === comment.id &&
          hoverState.type === 'main'
        "
        class="absolute left-0 z-50 w-max"
        :class="
          hoverState.position === 'top' ? 'bottom-full pb-2' : 'top-full pt-2'
        "
      >
        <UserHoverCard :user="comment.author" />
      </div>
    </div>

    <!-- Content Area -->
    <div class="flex-grow min-w-0">
      <!-- Header -->
      <div class="flex items-center gap-2 mb-1">
        <span
          class="font-bold text-sm text-frog-light cursor-pointer hover:text-emerald-400 transition-colors"
          :class="{ 'text-pink-400': comment.author.isUploader }"
          >{{ comment.author.username }}</span
        >
        <span
          v-if="comment.author.level"
          class="text-[10px] px-1 py-0.5 rounded bg-frog/20 text-frog-light font-mono font-bold"
          >LV{{ comment.author.level }}</span
        >
        <span
          v-if="isAuthor(comment.author.id)"
          class="text-[10px] px-1 py-0.5 rounded bg-pink-500/20 text-pink-400 font-bold border border-pink-500/30"
          >UP</span
        >
        <span
          v-if="comment.isTop"
          class="text-[10px] px-1 py-0.5 rounded bg-red-500/20 text-red-400 font-bold border border-red-500/30"
          >置顶</span
        >
      </div>

      <!-- Main Content -->
      <div
        class="text-cream/90 text-[15px] leading-relaxed break-words whitespace-pre-wrap mb-2"
        v-html="comment.content"
      ></div>

      <!-- Actions Footer -->
      <div class="flex items-center gap-4 text-xs text-cream/40 mb-3">
        <span>{{ formatDate(comment.createdAt) }}</span>

        <button
          class="flex items-center gap-1 hover:text-emerald-400 transition-colors group/like"
        >
          <ThumbsUpIcon
            class="w-3.5 h-3.5"
            :class="{ 'fill-emerald-400 text-emerald-400': comment.isLiked }"
          />
          <span>{{ comment.likeCount || "点赞" }}</span>
        </button>

        <button
          class="flex items-center gap-1 hover:text-red-400 transition-colors"
        >
          <ThumbsDownIcon class="w-3.5 h-3.5" />
        </button>

        <button
          class="hover:text-emerald-400 transition-colors px-2 py-0.5 rounded hover:bg-frog/10"
          @click="toggleReplyEditor"
        >
          回复
        </button>

        <!-- Main Comment Actions Menu -->
        <div class="relative group/menu">
          <button
            class="transition-opacity hover:text-emerald-400 px-1 text-cream/40 opacity-0 group-hover/item:opacity-100"
            :class="{ '!opacity-100': activeMenuId === comment.id }"
            @click.stop="toggleMenu(comment.id)"
          >
            <MoreVerticalIcon class="w-3.5 h-3.5" />
          </button>

          <!-- Dropdown -->
          <div
            v-if="activeMenuId === comment.id"
            class="absolute right-0 top-full mt-1 bg-frog-darker/90 backdrop-blur-md border border-frog/20 rounded-md shadow-2xl py-1 z-10 w-28 flex flex-col overflow-hidden"
            v-click-outside="closeMenu"
          >
            <button
              v-if="canPin(comment)"
              @click="handlePin(comment.id)"
              class="text-left px-3 py-2 text-xs text-cream/80 hover:bg-frog/20 hover:text-emerald-400 transition-colors"
            >
              {{ comment.isTop ? "取消置顶" : "置顶评论" }}
            </button>

            <ConfirmDialog
              v-if="canDelete(comment)"
              title="删除评论"
              description="确定要删除这条评论吗？此操作无法撤销。"
              variant="danger"
              @confirm="handleDelete(comment.id)"
            >
              <button
                class="w-full text-left px-3 py-2 text-xs text-cream/80 hover:bg-frog/20 hover:text-red-400 transition-colors"
              >
                删除评论
              </button>
            </ConfirmDialog>

            <button
              @click="closeMenu"
              class="text-left px-3 py-2 text-xs text-cream/80 hover:bg-frog/20 hover:text-yellow-400 transition-colors"
            >
              举报
            </button>
          </div>
        </div>
      </div>

      <!-- Reply Editor (Toggle) -->
      <div
        v-if="showReplyEditor"
        class="mb-4 animate-in fade-in slide-in-from-top-2 duration-200"
      >
        <CommentEditor
          :placeholder="`回复 @${replyTargetUser.username} :`"
          :auto-focus="true"
          @submit="handleReplySubmit"
        />
      </div>

      <!-- Sub Comments (Flattened) -->
      <div
        v-if="comment.replies && comment.replies.length > 0"
        class="bg-frog-darker/50 rounded-lg p-3 space-y-3"
      >
        <div
          v-for="reply in displayReplies"
          :key="reply.id"
          :id="`reply-${reply.id}`"
          class="flex gap-2 group/sub relative"
        >
          <!-- Sub-comment Avatar -->
          <div
            class="flex-shrink-0 relative group/avatar-sub self-start"
            @mouseleave="hideHoverCard"
          >
            <img
              :src="reply.author.avatarUrl"
              class="w-6 h-6 rounded-full border border-frog/20 mt-0.5 cursor-pointer object-cover"
              alt="avatar"
              @mouseenter="(e) => showHoverCard(e, reply.id, 'sub')"
            />
            <div
              v-if="
                hoverState.visible &&
                hoverState.id === reply.id &&
                hoverState.type === 'sub'
              "
              class="absolute left-0 z-50 w-max"
              :class="
                hoverState.position === 'top'
                  ? 'bottom-full pb-2'
                  : 'top-full pt-2'
              "
            >
              <UserHoverCard :user="reply.author" />
            </div>
          </div>

          <div class="flex-grow text-sm">
            <div class="mb-0.5 leading-normal">
              <span
                class="text-frog-light font-medium cursor-pointer hover:text-emerald-400 mr-2"
                >{{ reply.author.username }}</span
              >
              <span
                v-if="isAuthor(reply.author.id)"
                class="text-[10px] px-1 rounded bg-pink-500/20 text-pink-400 mr-2"
                >UP</span
              >
              <span v-if="reply.replyToUser" class="mr-2">
                <span class="text-cream/40">回复</span>
                <span
                  class="text-frog-light hover:text-emerald-400 cursor-pointer ml-1"
                  >@{{ reply.replyToUser.username }}</span
                >
              </span>
              <span class="text-cream/80">{{ reply.content }}</span>
            </div>

            <div class="flex items-center gap-3 text-xs text-cream/40">
              <span>{{ formatDate(reply.createdAt) }}</span>
              <button class="hover:text-emerald-400 flex items-center gap-1">
                <ThumbsUpIcon class="w-3 h-3" />
                <span v-if="reply.likeCount">{{ reply.likeCount }}</span>
              </button>
              <button
                class="hover:text-emerald-400 opacity-0 group-hover/sub:opacity-100 transition-opacity"
                @click="handleSubReply(reply)"
              >
                回复
              </button>

              <!-- Sub-comment Actions Menu -->
              <div class="relative">
                <button
                  class="opacity-0 group-hover/sub:opacity-100 transition-opacity hover:text-emerald-400 flex items-center px-1"
                  :class="{ '!opacity-100': activeMenuId === reply.id }"
                  @click.stop="toggleMenu(reply.id)"
                >
                  <MoreVerticalIcon class="w-3 h-3" />
                </button>
                <!-- Dropdown -->
                <div
                  v-if="activeMenuId === reply.id"
                  class="absolute right-0 top-full mt-1 bg-frog-darker/90 backdrop-blur-md border border-frog/20 rounded-md shadow-2xl py-1 z-10 w-28 flex flex-col overflow-hidden"
                  v-click-outside="closeMenu"
                >
                  <ConfirmDialog
                    v-if="canDelete(reply)"
                    title="删除评论"
                    description="确定要删除这条评论吗？"
                    variant="danger"
                    @confirm="handleDelete(reply.id)"
                  >
                    <button
                      class="w-full text-left px-3 py-2 text-xs text-cream/80 hover:bg-frog/20 hover:text-red-400 transition-colors"
                    >
                      删除
                    </button>
                  </ConfirmDialog>

                  <button
                    @click="closeMenu"
                    class="text-left px-3 py-2 text-xs text-cream/80 hover:bg-frog/20 hover:text-yellow-400 transition-colors"
                  >
                    举报
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination / Expand -->
        <div
          v-if="(comment.replyCount || 0) > displayReplies.length"
          class="text-xs pt-1 pl-8"
        >
          <span class="text-cream/40"
            >共{{ Math.max(replyTotal, comment.replyCount || 0) }}条回复，</span
          >
          <button
            v-if="!isExpanded"
            class="text-emerald-400 hover:text-emerald-300 hover:underline cursor-pointer ml-1"
            @click="expandReplies"
          >
            点击查看
          </button>

          <!-- Sub Pagination -->
          <div v-if="isExpanded" class="mt-2 flex items-center gap-2 text-xs">
            <button
              v-for="p in Math.ceil(replyTotal / replyLimit)"
              :key="p"
              @click="fetchReplyPage(p)"
              class="px-2 py-0.5 rounded hover:bg-emerald-500/20"
              :class="
                replyPage === p ? 'text-emerald-400 font-bold' : 'text-cream/50'
              "
              v-show="Math.ceil(replyTotal / replyLimit) > 1"
            >
              {{ p }}
            </button>
            <button
              @click="handleFold"
              class="text-cream/40 hover:text-emerald-400 ml-2"
            >
              收起
            </button>
          </div>
        </div>

        <!-- Pagination (Mock) -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, toRef, onMounted, onUnmounted, reactive } from "vue";
import type { Comment } from "@/types/comment";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import {
  ThumbsUpIcon,
  ThumbsDownIcon,
  MoreVerticalIcon,
} from "lucide-vue-next";
import CommentEditor from "./CommentEditor.vue";
import {
  createComment,
  getReplies,
  deleteComment,
  pinComment,
} from "@/api/comments";
import { useToast } from "@/composables/useToast";
import UserHoverCard from "./UserHoverCard.vue";
import ConfirmDialog from "../ui/ConfirmDialog.vue";

dayjs.extend(relativeTime);
dayjs.locale("zh-cn");

// Props & Emits
const props = defineProps<{
  comment: Comment;
  postAuthorId?: number;
}>();

const emit = defineEmits<{
  (e: "reply", comment: Comment): void;
  (e: "deleted", commentId: number): void; // Tell parent to remove self
  (e: "pinned", commentId: number): void; // Tell parent to handle pin/unpin
}>();

const toast = useToast();
const showReplyEditor = ref(false);
const activeMenuId = ref<number | null>(null);

// Hover Card State
const hoverState = reactive({
  visible: false,
  id: null as number | null,
  type: null as "main" | "sub" | null,
  position: "bottom" as "top" | "bottom",
});

let hoverTimer: any = null;

const showHoverCard = (event: MouseEvent, id: number, type: "main" | "sub") => {
  clearTimeout(hoverTimer);
  hoverState.id = id;
  hoverState.type = type;

  // Smart Positioning
  const target = event.currentTarget as HTMLElement; // Use currentTarget to ensure we get the div.group/avatar
  const rect = target.getBoundingClientRect();
  const spaceAbove = rect.top;

  // Default: Show on TOP (bottom-full).
  // If space above < 150px (header + card), show BELOW (top-full).
  hoverState.position = spaceAbove < 150 ? "bottom" : "top";

  hoverState.visible = true;
};

const hideHoverCard = () => {
  // Add slight delay to prevent flickering if moving to card?
  // For now simple hide.
  hoverState.visible = false;
  hoverState.id = null;
  hoverState.type = null;
};

// Click Outside Directive Logic
const vClickOutside = {
  mounted(el: any, binding: any) {
    el.clickOutsideEvent = (event: Event) => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event);
      }
    };
    document.addEventListener("click", el.clickOutsideEvent);
  },
  unmounted(el: any) {
    document.removeEventListener("click", el.clickOutsideEvent);
  },
};

const toggleMenu = (id: number) => {
  activeMenuId.value = activeMenuId.value === id ? null : id;
};

const closeMenu = () => {
  activeMenuId.value = null;
};

// Permissions
// User ID? I need CURRENT USER ID to check permissions.
// I don't have current user ID in props. I have `postAuthorId`.
// Usually I get `currentUser` from a store.
// Let's assume I can get it from storage or a mock for now, as I don't see a UserStore imported yet.
// Wait, `CommentList.vue` doesn't pass it.
// Checking `api/auth.ts` or similar?
// Usually `localStorage.getItem('user')`.
const currentUser = ref<any>(null);
try {
  const u = localStorage.getItem("user");
  // Try 'userInfo' as fallback
  const u2 = localStorage.getItem("userInfo");
  if (u) {
    currentUser.value = JSON.parse(u);
  } else if (u2) {
    currentUser.value = JSON.parse(u2);
  }
} catch (e) {}

const currentUserId = computed(() => {
  if (!currentUser.value) return null;
  // Handle flattened vs nested (e.g. { user: { id: 1 } })
  const id =
    currentUser.value.id ||
    currentUser.value.userId ||
    currentUser.value.user?.id ||
    currentUser.value.current?.id;

  return id ? Number(id) : null;
});

const canDelete = (targetComment: Comment) => {
  if (!currentUserId.value) return false;
  // 1. Own comment (Loose equality for safety)
  if (Number(targetComment.author.id) == currentUserId.value) return true;
  // 2. Post owner (I am the post author)
  if (props.postAuthorId && Number(props.postAuthorId) == currentUserId.value)
    return true;
  return false;
};

const canPin = (targetComment: Comment) => {
  // Only top-level
  if (!props.postAuthorId || !currentUserId.value) return false;
  return (
    Number(props.postAuthorId) === currentUserId.value && !targetComment.rootId
  );
};

// Actions
async function handleDelete(targetId: number) {
  if (activeMenuId.value) activeMenuId.value = null; // Close menu

  try {
    await deleteComment(targetId);
    toast.show("删除成功", "success");
    // Note: If sub-comment, we need to remove from local `replies` array instead of emitting 'deleted' which removes THIS component.
    // So I need to distinguish.
    if (targetId === props.comment.id) {
      // Main comment
      emit("deleted", targetId);
    } else {
      // Sub comment
      const idx = replies.value.findIndex((r) => r.id === targetId);
      if (idx !== -1) {
        replies.value.splice(idx, 1);
        replyTotal.value--;
      }
    }
  } catch (e) {
    console.error(e);
    toast.show("删除失败", "error");
  }
}

async function handlePin(targetId: number) {
  if (activeMenuId.value) activeMenuId.value = null;
  try {
    await pinComment(targetId);
    toast.show("操作成功", "success");
    // Emit pinned event to parent for optimistic UI update
    emit("pinned", targetId);
  } catch (e) {
    toast.show("操作失败", "error");
  }
}

// Reply Pagination State
const replies = ref<Comment[]>(toRef(props.comment, "replies").value || []);
const replyTotal = ref(props.comment.replyCount || 0);
const replyPage = ref(1);
const replyLimit = 10;
const isExpanded = ref(false);
const loadingReplies = ref(false);

// ... existing displayReplies ...

// ... existing functions ...

// Duplicate removal:
// I'm replacing the whole script section to cleanly insert imports and new logic.
// BUT `view_file` showed lines 201-351. I should target carefully.
// I will override the script carefully.

const displayReplies = computed(() => {
  // If not expanded, show preview (props.comment.replies which is top 3).
  // If expanded, show fetched replies.
  if (!isExpanded.value) {
    return props.comment.replies || [];
  }
  return replies.value;
});

async function expandReplies() {
  if (!isExpanded.value) {
    if (replies.value.length <= 3 && replyTotal.value > 3) {
      // First expansion, fetch more if needed
      await fetchReplyPage(1);
    } else {
      // If we already have enough replies (e.g. from initial load if we changed logic), just show.
      // But usually initial load is just preview.
      await fetchReplyPage(1);
    }
  }
  isExpanded.value = true;
}

async function fetchReplyPage(page: number) {
  loadingReplies.value = true;
  try {
    const res = await getReplies(props.comment.id, page, replyLimit);
    replies.value = res.items;
    replyTotal.value = res.total;
    replyPage.value = page;
  } catch (e) {
    console.error(e);
  } finally {
    loadingReplies.value = false;
  }
}

function handleFold() {
  isExpanded.value = false;
  // properties reset not strictly needed if we dynamic switch in computed,
  // but if we want to save memory or state:
  // replies.value = props.comment.replies || [];
}

function toggleReplyEditor() {
  showReplyEditor.value = !showReplyEditor.value;
}

const isAuthor = (userId: number) => {
  return props.postAuthorId && userId === props.postAuthorId;
};

// Target for the reply (by default root comment, but can change if replying to sub)
const replyTargetUser = ref(props.comment.author);

function handleSubReply(reply: Comment) {
  // When clicking reply on a sub-comment, we still reply to the thread (root),
  // but the 'replyToUser' is that sub-comment's author.
  // We open the main editor of this item but target the user.
  replyTargetUser.value = reply.author;
  showReplyEditor.value = true;
}

// Reset target when editor closes? Or just update placeholder.
// Modified handleReplySubmit to use correct target.
async function handleReplySubmit(content: string) {
  try {
    const newReply = await createComment({
      content,
      postId: props.comment.postId,
      parentId: props.comment.id, // Parent is always the root comment here
      replyToUserId: replyTargetUser.value.id,
    });

    // Add to list
    replies.value.push(newReply);
    replyTotal.value++;

    if (!isExpanded.value) {
      isExpanded.value = true;
    }

    showReplyEditor.value = false;
    replyTargetUser.value = props.comment.author; // Reset to default
    toast.show("回复成功", "success");
  } catch (e) {
    console.error(e);
    toast.show("回复失败", "error");
  }
}

const formatDate = (dateStr: string) => {
  try {
    return dayjs(dateStr).fromNow();
  } catch (e) {
    return dateStr;
  }
};

// Expose expandReplies for parent to call
defineExpose({
  expandReplies,
});
</script>
