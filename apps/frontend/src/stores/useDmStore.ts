import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { io, type Socket } from "socket.io-client";
import { useUserStore } from "./useUserStore";
import { useNotificationStore } from "./useNotificationStore";
import { useToast } from "@/composables/useToast";
import { config } from "@/config";
import router from "@/router";

export interface Conversation {
  id: number;
  user1Id: number;
  user2Id: number;
  lastMessageContent: string;
  lastMessageAt: string;
  user1: { id: number; username: string; avatarUrl: string };
  user2: { id: number; username: string; avatarUrl: string };
  // Helper to get partner info
  partner?: { id: number; username: string; avatarUrl: string };
  unreadCount?: number;
}

export interface Message {
  id: number;
  conversationId: number;
  senderId: number;
  content: string;
  type?: "text" | "image";
  isRead: boolean;
  createdAt: string;
  sender?: { id: number; username: string; avatarUrl: string };
  tempId?: string;
}

export const useDmStore = defineStore(
  "dm",
  () => {
    const userStore = useUserStore();
    const socket = ref<Socket | null>(null);
    const isConnected = ref(false); // Make this a ref, not computed relying on non-reactive property

    const conversations = ref<Conversation[]>([]);
    const messages = ref<Message[]>([]); // Current active conversation messages
    const activeId = ref<number | null>(null); // Active Conversation ID

    // const isConnected = computed(() => socket.value?.connected ?? false); // REMOVED

    function connect() {
      if (socket.value?.connected) {
        console.log("[DM Store] Already connected to chat socket");
        isConnected.value = true;
        return;
      }
      // The previous code had token check issues?
      // Let's stick to fixing reactivity first.
      if (!userStore.current?.id) {
        // Simplified check
        console.warn("[DM Store] Cannot connect - no user ID");
        return;
      }

      console.log(
        "[DM Store] Connecting to chat socket for user:",
        userStore.current?.id
      );
      socket.value = io(`${config.wsBase}/chat`, {
        auth: { token: userStore.accessToken },
        transports: ["websocket"],
        path: config.socketPath,
      });

      socket.value.on("connect", () => {
        console.log("[DM Store] Chat Socket Connected successfully");
        isConnected.value = true;

        // Re-join active conversation room if exists
        if (activeId.value) {
          console.log(
            "[DM Store] Re-joining conversation room:",
            activeId.value
          );
          socket.value?.emit("joinConversation", activeId.value);
        }
      });

      socket.value.on("disconnect", () => {
        console.log("[DM Store] Socket disconnected");
        isConnected.value = false;
      });

      socket.value.on("newMessage", (msg: Message) => {
        console.log("[DM Store] New message received:", msg);

        // Check if we are actually viewing the DM page
        const isDmPage =
          router.currentRoute.value.path.startsWith("/dm") ||
          router.currentRoute.value.path.startsWith("/chat");
        const isActive = isDmPage && msg.conversationId === activeId.value;

        // If message is for active conversation AND we are on the page
        if (isActive) {
          console.log(
            "[DM Store] Message is for active conversation, appending and marking read"
          );
          messages.value.push(msg);
          // Mark as read immediately when active in window
          markAsRead(msg.conversationId);
        } else {
          console.log(
            "[DM Store] Message is not for active conversation, updating notification stats"
          );
          // If not active conversation, increment global unread count
          const notificationStore = useNotificationStore();
          notificationStore.fetchUnreadStats();
        }
        updateConversationList(msg, isActive);
      });

      socket.value.on(
        "messagesRead",
        (payload: { conversationId: number; readerId: number }) => {
          console.log(
            "[DM Store] Messages read event BROADCAST received:",
            payload
          );
          // If I am active on this conversation, update my sent messages to isRead = true
          if (activeId.value === payload.conversationId) {
            console.log("[DM Store] Updating local messages to READ status");
            let updated = false;
            messages.value.forEach((m) => {
              if (m.senderId !== payload.readerId && !m.isRead) {
                m.isRead = true;
                updated = true;
              }
            });
            if (updated) {
              messages.value = [...messages.value];
              console.log(
                "[DM Store] Local messages state updated for UI reactivity"
              );
            }
          }
        }
      );

      // 监听 WebSocket 异常事件（后端 ForbiddenException 等）
      const toast = useToast();
      socket.value.on(
        "exception",
        (error: { status: string; message: string }) => {
          console.error("[DM Store] WebSocket exception:", error);
          // 显示错误提示给用户
          toast.show(error.message || "发送消息失败", "error");
        }
      );

      // Bind Notification Store
      const notificationStore = useNotificationStore();
      socket.value.on("newNotification", (data) => {
        notificationStore.handleSocketNotification(data);
      });

      socket.value.on("notificationDeleted", (data) => {
        notificationStore.handleSocketNotificationRemoval(data);
      });

      // Initial fetch
      notificationStore.init();
    }

    function disconnect() {
      socket.value?.disconnect();
      socket.value = null;
      isConnected.value = false;
    }

    // New Action
    async function markAsRead(conversationId: number) {
      if (!userStore.accessToken) return;
      try {
        await fetch(
          `${config.apiBase}/chat/conversations/${conversationId}/read`,
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${userStore.accessToken}`,
            },
          }
        );

        // Optimistically clear unread count for this conversation
        const conv = conversations.value.find((c) => c.id === conversationId);
        if (conv) {
          // Update total count in notification store
          const notificationStore = useNotificationStore();
          // We don't have direct access here easily without potential circular dep?
          // Actually we imported it.
          // But useNotificationStore tracks total itself.

          if (conv.unreadCount && conv.unreadCount > 0) {
            // Decrease logic? Or just refetch stats.
            // Refetching stats is safer.
            notificationStore.fetchUnreadStats();
          }
          conv.unreadCount = 0;
        }
      } catch (e) {
        console.error("Failed to mark read", e);
      }
    }

    // Helper to update sidebar preview
    function updateConversationList(msg: Message, isActive: boolean = false) {
      const idx = conversations.value.findIndex(
        (c) => c.id === msg.conversationId
      );
      if (idx !== -1) {
        const conv = conversations.value[idx];
        conv.lastMessageContent = msg.content;
        conv.lastMessageAt = msg.createdAt;

        // If not active, increment unread count & only if I am the receiver
        if (!isActive && msg.senderId !== userStore.current?.id) {
          conv.unreadCount = (conv.unreadCount || 0) + 1;
        }

        // Move to top
        conversations.value.splice(idx, 1);
        conversations.value.unshift(conv);
      } else {
        // New conversation? Fetch lists again or handle dynamically if we had full convo data
        fetchConversations();
      }
    }

    async function fetchConversations() {
      console.log("[DM Store] Fetching conversations...");
      if (!userStore.accessToken) {
        console.warn("[DM Store] No access token available");
        return;
      }
      try {
        const response = await fetch(`${config.apiBase}/chat/conversations`, {
          headers: {
            Authorization: `Bearer ${userStore.accessToken}`,
          },
        });
        console.log("[DM Store] Fetch response status:", response.status);
        if (response.ok) {
          const data = await response.json();
          console.log("[DM Store] Received conversations:", data);
          conversations.value = data;
        } else {
          console.error(
            "[DM Store] Failed to fetch conversations:",
            response.statusText
          );
        }
      } catch (error) {
        console.error("[DM Store] Error fetching conversations:", error);
      }
    }

    async function fetchMessages(conversationId: number) {
      activeId.value = conversationId;
      messages.value = []; // Clear previous messages

      // Join room
      socket.value?.emit("joinConversation", conversationId);

      if (!userStore.accessToken) return;

      // Fetch history
      try {
        const response = await fetch(
          `${config.apiBase}/chat/conversations/${conversationId}/messages`,
          {
            headers: {
              Authorization: `Bearer ${userStore.accessToken}`,
            },
          }
        );
        if (response.ok) {
          messages.value = await response.json();
          // Mark as read immediately when loading active conversation
          await markAsRead(conversationId);
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error);
      }
    }

    function sendMessage(content: string, type: "text" | "image" = "text") {
      if (!activeId.value || !userStore.current) return;

      // Find receiver from active conversation logic
      const conv = conversations.value.find((c) => c.id === activeId.value);
      if (!conv) return;

      const receiverId =
        conv.user1Id === userStore.current.id ? conv.user2Id : conv.user1Id;

      const payload = {
        senderId: userStore.current.id,
        receiverId,
        content,
        type,
      };

      socket.value?.emit("sendMessage", payload, (response: Message) => {
        // Ack callback (if backend returns)
        if (response && response.id) {
          messages.value.push(response);
          updateConversationList(response);
        }
      });

      // Optimistic UI?
      // Let's wait for Ack for now.
    }

    function startConversation(targetUserId: number): Promise<boolean> {
      return new Promise((resolve) => {
        if (!userStore.current) {
          resolve(false);
          return;
        }

        socket.value?.emit(
          "startChat",
          { user1Id: userStore.current.id, user2Id: targetUserId },
          (conv: Conversation) => {
            if (conv) {
              const idx = conversations.value.findIndex(
                (c) => c.id === conv.id
              );
              if (idx === -1) {
                conversations.value.unshift(conv);
              }
              // Explicitly fetch messages here
              fetchMessages(conv.id);
              resolve(true);
            } else {
              resolve(false);
            }
          }
        );
      });
    }

    return {
      socket,
      conversations,
      messages,
      activeId,
      isConnected,
      connect,
      disconnect,
      fetchConversations,
      fetchMessages,
      sendMessage,
      startConversation,
      markAsRead,
    };
  },
  {
    persist: {
      paths: ["activeId"],
    },
  }
);
