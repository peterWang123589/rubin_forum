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
              @click="$router.push('/notifications/comments')"
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              <span>回复我的</span>
              <span
                v-if="store.unreadComments > 0"
                class="ml-auto text-xs bg-red-500 text-white px-2 py-0.5 rounded-full"
                >{{ store.unreadComments }}</span
              >
            </button>
            <button
              class="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-emerald-400 bg-emerald-500/10 transition-colors"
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
            <h1 class="text-xl font-bold text-white">新增粉丝</h1>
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
            <span class="text-6xl mb-4">👥</span>
            <p>暂无新粉丝</p>
          </div>

          <div v-else class="divide-y divide-gray-800">
            <div
              v-for="item in notifications"
              :key="item.id"
              class="p-4 sm:p-6 hover:bg-white/5 transition-colors flex items-center gap-4 sm:gap-6"
              :class="{ 'bg-emerald-500/5': !item.isRead }"
            >
              <UiAvatar
                :src="item.sender?.avatarUrl"
                :alt="item.sender?.username"
                :size="56"
                class="ring-1 ring-gray-700"
              />
              <div class="flex-1 min-w-0">
                <div
                  class="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3"
                >
                  <span
                    class="font-bold text-white text-base sm:text-lg tracking-tight"
                  >
                    {{ item.sender?.username }}
                  </span>
                  <span class="text-gray-400 text-sm">关注了你</span>
                </div>
                <div
                  class="text-gray-500 text-xs sm:text-sm mt-1 flex items-center gap-3"
                >
                  <span class="truncate max-w-[200px] sm:max-w-md">
                    {{
                      (item.sender as any)?.bio || "这个家伙很懒，什么都没留下"
                    }}
                  </span>
                  <span class="flex-shrink-0 opacity-60"
                    >• {{ formatDate(item.createdAt) }}</span
                  >
                </div>
              </div>

              <button
                @click="toggleFollow(item.senderId)"
                :disabled="followLoading === item.senderId"
                class="px-5 py-1.5 rounded-full text-sm font-bold transition-all disabled:opacity-50"
                :class="
                  isFollowing(item.senderId)
                    ? 'border border-gray-700 text-gray-400 hover:bg-gray-800'
                    : 'bg-emerald-500 text-frog-darker hover:bg-emerald-400 shadow-lg shadow-emerald-500/10'
                "
              >
                {{
                  followLoading === item.senderId
                    ? "..."
                    : isFollowing(item.senderId)
                    ? "互相关注"
                    : "关注"
                }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import { useNotificationStore } from "../../stores/useNotificationStore";
import { useUserStore } from "../../stores/useUserStore";
import { useDmStore } from "../../stores/useDmStore";
import { UiAvatar } from "@rubin-ui/core";
import { useRouter } from "vue-router";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/zh-cn";

dayjs.extend(relativeTime);
dayjs.locale("zh-cn");
import { config } from "@/config";

interface Notification {
  id: number;
  type: string;
  senderId: number;
  sender: { username: string; avatarUrl: string; bio?: string };
  isRead: boolean;
  createdAt: string;
}

const store = useNotificationStore();
const userStore = useUserStore();
const dmStore = useDmStore();
const router = useRouter();
const notifications = ref<Notification[]>([]);
const followingIds = ref<Set<number>>(new Set());
const followLoading = ref<number | null>(null);
const loading = ref(true);

// Socket Listeners
const handleNewFollower = (notif: Notification) => {
  if (notif.type === "NEW_FOLLOWER") {
    // Deduplication check
    if (notifications.value.some((n) => n.id === notif.id)) {
      console.log(
        "[FollowerPage] Deduplicated existing notification:",
        notif.id
      );
      return;
    }

    console.log("[FollowerPage] Real-time: Added new follower to list");
    // Add to top and update list
    notifications.value.unshift({ ...notif, isRead: true }); // Mark as read since user is on the page
    // Refresh following check for this user
    fetchFollowingList();
    // Sync global counts
    userStore.fetchCurrentUser();
    // Also since we added it as read locally, trigger a markAsRead for this specific ID or the type
    store.markOneAsRead(notif.id, "NEW_FOLLOWER");
  }
};

const handleFollowerRemoved = (payload: { senderId: number; type: string }) => {
  if (payload.type === "NEW_FOLLOWER") {
    console.log(
      "[FollowerPage] Real-time: Removing follower from list",
      payload.senderId
    );
    notifications.value = notifications.value.filter(
      (n) => n.senderId !== payload.senderId
    );
    // Sync global counts
    userStore.fetchCurrentUser();
  }
};

onMounted(async () => {
  await fetchNotifications();
  await fetchFollowingList();

  // Auto-mark as read on visit (standard requirement for this category)
  if (notifications.value.length > 0) {
    await store.markAsRead("NEW_FOLLOWER");
    // Sync sidebar counts
    await store.fetchUnreadStats();
    // Update local state to show read
    notifications.value.forEach((n) => (n.isRead = true));
  }

  // Bind Socket Events if connected
  if (dmStore.socket) {
    dmStore.socket.on("newNotification", handleNewFollower);
    dmStore.socket.on("notificationDeleted", handleFollowerRemoved);
  }
});

onUnmounted(() => {
  if (dmStore.socket) {
    dmStore.socket.off("newNotification", handleNewFollower);
    dmStore.socket.off("notificationDeleted", handleFollowerRemoved);
  }
});

async function fetchNotifications() {
  loading.value = true;
  try {
    const res = await fetch(
      `${config.apiBase}/notifications?type=NEW_FOLLOWER`,
      {
        headers: { Authorization: `Bearer ${userStore.accessToken}` },
      }
    );
    if (res.ok) {
      notifications.value = await res.json();
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
}

async function fetchFollowingList() {
  if (!userStore.accessToken || notifications.value.length === 0) return;

  // Fetch follow status for each unique sender
  const uniqueSenderIds = [
    ...new Set(notifications.value.map((n) => n.senderId)),
  ];

  await Promise.all(
    uniqueSenderIds.map(async (id) => {
      try {
        const res = await fetch(`${config.apiBase}/users/${id}/is-following`, {
          headers: { Authorization: `Bearer ${userStore.accessToken}` },
        });
        if (res.ok) {
          const { isFollowing } = await res.json();
          if (isFollowing) {
            followingIds.value.add(id);
          }
        }
      } catch (e) {
        console.error(`Status check failed for user ${id}`, e);
      }
    })
  );
}

function isFollowing(userId: number) {
  return followingIds.value.has(userId);
}

async function toggleFollow(userId: number) {
  if (!userStore.accessToken) return;
  const currentlyFollowing = isFollowing(userId);
  followLoading.value = userId;

  try {
    const method = currentlyFollowing ? "DELETE" : "POST";
    const res = await fetch(`${config.apiBase}/users/${userId}/follow`, {
      method,
      headers: { Authorization: `Bearer ${userStore.accessToken}` },
    });

    if (res.ok) {
      if (currentlyFollowing) {
        followingIds.value.delete(userId);
      } else {
        followingIds.value.add(userId);
      }
      // Sync global counts!
      userStore.fetchCurrentUser();
    }
  } catch (e) {
    console.error(e);
  } finally {
    followLoading.value = null;
  }
}

async function markAllRead() {
  notifications.value.forEach((n) => (n.isRead = true));
  await store.markAsRead("NEW_FOLLOWER");
}

function formatDate(date: string) {
  return dayjs(date).fromNow();
}
</script>
