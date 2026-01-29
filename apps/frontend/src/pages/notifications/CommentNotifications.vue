<template>
  <div class="max-w-[1240px] mx-auto pt-24 pb-12 px-4 sm:px-6">
    <div class="grid grid-cols-12 gap-8">
      <!-- Sidebar -->
      <div class="col-span-12 md:col-span-3">
        <div
          class="bg-[#161b22] border border-gray-800 rounded-xl p-4 sticky top-24"
        >
          <h2 class="text-lg font-bold text-white mb-4 px-2">通知中心</h2>
          <nav class="space-y-1">
            <button
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-emerald-400 bg-emerald-500/10 transition-colors"
            >
              <span>回复我的</span>
              <span
                v-if="store.unreadComments > 0"
                class="ml-auto text-xs bg-red-500 text-white px-2 py-0.5 rounded-full"
                >{{ store.unreadComments }}</span
              >
            </button>
            <button
              @click="$router.push('/notifications/followers')"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <span>新增粉丝</span>
              <span
                v-if="store.unreadFollowers > 0"
                class="ml-auto text-xs bg-red-500 text-white px-2 py-0.5 rounded-full"
                >{{ store.unreadFollowers }}</span
              >
            </button>
            <button
              @click="$router.push('/notifications/likes')"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <span>收到的赞</span>
            </button>
            <button
              @click="$router.push('/notifications/system')"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <span>系统通知</span>
            </button>
          </nav>
        </div>
      </div>

      <!-- Content -->
      <div class="col-span-12 md:col-span-9">
        <div
          class="bg-[#161b22] border border-gray-800 rounded-xl min-h-[600px] flex flex-col"
        >
          <div
            class="p-6 border-b border-gray-800 flex justify-between items-center"
          >
            <h1 class="text-xl font-bold text-white">回复我的</h1>
            <button
              class="text-sm text-gray-400 hover:text-white"
              @click="markAllRead"
            >
              全部已读
            </button>
          </div>

          <div v-if="loading" class="p-8 text-center text-gray-500">
            加载中...
          </div>

          <div
            v-else-if="notifications.length === 0"
            class="p-12 text-center text-gray-500 flex flex-col items-center"
          >
            <span class="text-6xl mb-4">📭</span>
            <p>暂无回复通知</p>
          </div>

          <div v-else class="flex flex-col gap-4 p-4">
            <div
              v-for="item in notifications"
              :key="item.id"
              class="group relative bg-[#1c2128] border border-gray-700 rounded-xl p-4 hover:border-emerald-500/50 transition-all shadow-sm"
              :class="{
                'border-l-4 border-l-emerald-500 bg-[#1c2128]/80': !item.isRead,
              }"
            >
              <div class="flex gap-4">
                <UiAvatar
                  :src="item.sender?.avatarUrl"
                  :alt="item.sender?.username"
                  :size="48"
                  class="flex-shrink-0 border border-gray-700"
                />

                <div class="flex-1 min-w-0">
                  <div class="flex items-center justify-between mb-2">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-bold text-white text-base">{{
                        item.sender?.username
                      }}</span>
                      <span class="text-gray-400 text-sm">
                        {{
                          item.type === "POST_COMMENT"
                            ? "评论了你的帖子"
                            : "回复了你的评论"
                        }}
                      </span>
                      <span
                        class="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full ml-2"
                      >
                        {{ formatDate(item.createdAt) }}
                      </span>
                    </div>
                  </div>

                  <div
                    class="bg-[#0d1117] border border-gray-800 rounded-lg p-3 text-gray-200 text-sm leading-relaxed mb-3 group-hover:border-gray-700 transition-colors"
                  >
                    {{ item.content }}
                  </div>

                  <div class="flex justify-end">
                    <button
                      class="text-sm text-emerald-400 hover:text-emerald-300 font-medium transition-colors flex items-center gap-1"
                      @click="goToPost(item)"
                    >
                      查看详情
                      <span class="text-lg">→</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { useUserStore } from "../../stores/useUserStore";
import { UiAvatar } from "@rubin-ui/core";
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";
import http from "@/api/http";

dayjs.extend(relativeTime);
dayjs.locale("zh-cn");

interface Notification {
  id: number;
  type: string;
  senderId: number;
  sender: { username: string; avatarUrl: string };
  content: string;
  isRead: boolean;
  createdAt: string;
  relatedEntityId: number;
}

const store = useNotificationStore();
const userStore = useUserStore();
const router = useRouter();
const notifications = ref<Notification[]>([]);
const loading = ref(true);

onMounted(() => {
  fetchNotifications();
});

async function fetchNotifications() {
  loading.value = true;
  try {
    const res = await http.get<Notification[]>("/notifications");
    notifications.value = res.data.filter((n: Notification) =>
      ["POST_COMMENT", "COMMENT_REPLY"].includes(n.type)
    );
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function markAllRead() {
  // Mark as read (not delete)
  await store.markAsRead("COMMENT_REPLY");
  await store.markAsRead("POST_COMMENT");
  // Update local UI - mark all as read
  notifications.value = notifications.value.map((n) => ({
    ...n,
    isRead: true,
  }));
}

function formatDate(date: string) {
  return dayjs(date).fromNow();
}

async function goToPost(item: Notification) {
  try {
    // Mark this notification as read if unread
    if (!item.isRead) {
      await store.markOneAsRead(item.id, item.type);
      // Update local state
      const idx = notifications.value.findIndex((n) => n.id === item.id);
      if (idx !== -1) {
        notifications.value[idx].isRead = true;
      }
    }

    // Fetch comment details to get postId and rootId
    const res = await http.get(`/comments/${item.relatedEntityId}`);
    const comment = res.data;

    if (comment.postId) {
      const query: Record<string, any> = {
        highlightCommentId: String(comment.id),
      };

      // If it's a reply (has rootId), include it so we can expand parent
      if (comment.rootId) {
        query.rootCommentId = String(comment.rootId);
      }

      router.push({
        path: `/threads/${comment.postId}`,
        query,
      });
    } else {
      console.warn("Comment has no postId", comment);
    }
  } catch (e) {
    console.error("Failed to navigate to comment", e);
  }
}
</script>
