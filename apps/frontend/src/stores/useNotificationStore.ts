import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { useUserStore } from "./useUserStore";
import { useDmStore } from "./useDmStore";
import http from "@/api/http";

interface NotificationStats {
  total: number;
  counts: Record<string, number>;
}

export const useNotificationStore = defineStore("notification", () => {
  const unreadStats = ref<NotificationStats>({ total: 0, counts: {} });
  const unreadDms = ref(0);
  const userStore = useUserStore();
  const dmStore = useDmStore();

  const unreadComments = computed(
    () =>
      (unreadStats.value.counts["COMMENT_REPLY"] || 0) +
      (unreadStats.value.counts["POST_COMMENT"] || 0)
  );
  const unreadFollowers = computed(
    () => unreadStats.value.counts["NEW_FOLLOWER"] || 0
  );
  const unreadSystem = computed(() => unreadStats.value.counts["SYSTEM"] || 0);
  const unreadLikes = computed(() => unreadStats.value.counts["LIKE"] || 0);

  // Total unread notifications + DMs
  const totalAllUnread = computed(
    () => unreadStats.value.total + unreadDms.value
  );

  async function fetchUnreadStats() {
    if (!userStore.accessToken) return;
    try {
      const [notifRes, chatRes] = await Promise.all([
        http.get<NotificationStats>("/notifications/stats"),
        http.get<{ unreadCount: number }>("/chat/stats"),
      ]);

      unreadStats.value = notifRes.data;
      unreadDms.value = chatRes.data.unreadCount;
    } catch (e) {
      console.error("Failed to fetch notification stats", e);
    }
  }

  async function markAsRead(type?: string) {
    if (!userStore.accessToken) return;
    try {
      // Optimistic update
      if (type) {
        const count = unreadStats.value.counts[type] || 0;
        unreadStats.value.total = Math.max(0, unreadStats.value.total - count);
        unreadStats.value.counts[type] = 0;
      } else {
        unreadStats.value = { total: 0, counts: {} };
      }

      await http.put("/notifications/read", { type });
    } catch (e) {
      console.error("Failed to mark notifications as read", e);
    }
  }

  async function clearNotifications(type?: string) {
    if (!userStore.accessToken) return;
    try {
      if (type) {
        const count = unreadStats.value.counts[type] || 0;
        unreadStats.value.total = Math.max(0, unreadStats.value.total - count);
        unreadStats.value.counts[type] = 0;
      }

      await http.delete("/notifications/clear", { params: { type } });
    } catch (e) {
      console.error("Failed to clear notifications", e);
    }
  }

  // Socket setup
  // We need to listen to 'newNotification'.
  // Since socket is managed in `useDmStore` (or we move connection to a better place),
  // let's grab the socket from there if possible, or watch `isConnected`.

  // Actually, DmStore exposes `socket` (it's ref).
  // But strictly speaking, we should probably setup listener one time.
  // A cleaner way for now: DmStore handles connection, we watch for connection and bind events.

  function init() {
    // Poll once
    fetchUnreadStats();

    // Setup listener whenever socket connects
    // We can rely on DmStore exposing the socket object?
    // Checking DmStore implementation...
    // It has `socket` state.

    // Let's use a watcher or just hook into where DmStore connects?
    // Or simply, assume DmStore connects on app start.
    // We can iterate: Add a method `bindEvents(socket)` and call it from DmStore or App.vue.
  }

  function handleSocketNotification(payload: any) {
    console.log("New notification received:", payload);
    // Increment local state
    if (!unreadStats.value.counts[payload.type]) {
      unreadStats.value.counts[payload.type] = 0;
    }
    unreadStats.value.counts[payload.type]++;
    unreadStats.value.total++;
  }

  function handleSocketNotificationRemoval(payload: {
    senderId: number;
    type: string;
  }) {
    console.log("Notification removed via socket:", payload);
    // Decrement local state if it's currently unread
    // Simple logic: we only know there's a deletion. To be precise, we'd need to know if the deleted one was unread.
    // Given the backend deletes all notifications of that type between these users, we can just fetch stats again for accuracy
    // or perform a simple decrement if we believe it was unread.
    // Fetching stats is safer given we don't know the exact ID being deleted here.
    fetchUnreadStats();
  }

  async function markOneAsRead(notificationId: number, type: string) {
    if (!userStore.accessToken) return;
    try {
      // Optimistic update
      if (type && unreadStats.value.counts[type] > 0) {
        unreadStats.value.counts[type]--;
        unreadStats.value.total = Math.max(0, unreadStats.value.total - 1);
      }

      await http.put(`/notifications/mark/${notificationId}`);
    } catch (e) {
      console.error("Failed to mark notification as read", e);
      // Revert optimistic update
      if (type) {
        unreadStats.value.counts[type]++;
        unreadStats.value.total++;
      }
    }
  }

  return {
    unreadStats,
    unreadComments,
    unreadFollowers,
    unreadSystem,
    unreadLikes,
    unreadDms,
    totalAllUnread,
    fetchUnreadStats,
    markAsRead,
    markOneAsRead,
    clearNotifications,
    handleSocketNotification,
    handleSocketNotificationRemoval,
    init,
  };
});
