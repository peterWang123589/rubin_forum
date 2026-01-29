<template>
  <div
    class="flex h-[80vh] bg-frog-darker rounded-xl shadow-2xl overflow-hidden border border-frog/20 max-w-6xl mx-auto mt-8"
  >
    <ChatSidebar
      :conversations="conversations"
      :active-id="activeId"
      @select="(id) => fetchMessages(id)"
      class="w-80 border-r border-frog/20"
    />
    <ChatWindow
      :conversation="activeConv"
      :messages="messages"
      :self-id="selfId"
      :loading="isInitializing"
      @send="send"
      class="flex-1"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, watch, ref } from "vue";
import ChatSidebar from "@/components/ChatSidebar.vue";
import ChatWindow from "@/components/ChatWindow.vue";
import { useDmStore } from "@/stores/useDmStore";
import { useUserStore } from "@/stores/useUserStore";

import { useRouter, useRoute } from "vue-router";

const router = useRouter();
const route = useRoute();
const dmStore = useDmStore();
const userStore = useUserStore();

const isInitializing = ref(true);

onMounted(async () => {
  console.log("[DmPage] Component mounted");
  console.log("[DmPage] Current user:", userStore.current);

  // Always fetch conversations list (REST API)
  await dmStore.fetchConversations();

  console.log("[DmPage] Conversations after fetch:", dmStore.conversations);

  // If socket is already connected, handle navigation immediately
  if (dmStore.isConnected) {
    await handleInitialNavigation();
    isInitializing.value = false;
  } else {
    // If not connected, wait for watch, verify timeout as fallback?
    // Actually watch will trigger handleInitialNavigation
    // But we should eventually show UI if it takes too long.
    setTimeout(() => {
      if (isInitializing.value) isInitializing.value = false;
    }, 2000); // 2s timeout fallback
  }
});

// Watch for connection changes in case we loaded before socket was ready
watch(
  () => dmStore.isConnected,
  async (connected) => {
    if (connected && isInitializing.value) {
      console.log("[DmPage] Socket connected, checking initial navigation");
      await handleInitialNavigation();
      isInitializing.value = false;
    }
  }
);

// ... existing handleInitialNavigation ...

async function handleInitialNavigation() {
  const targetUserId = route.query.userId;

  // Case 1: URL has userId (initiated from Profile)
  if (targetUserId && dmStore.isConnected) {
    console.log("[DmPage] Starting conversation with user:", targetUserId);
    const success = await dmStore.startConversation(Number(targetUserId));
    if (success) {
      // Clean URL to hide userId
      router.replace({ path: "/dm", query: {} });
    }
  }
  // Case 2: No URL param, but we have persisted activeId
  else if (!targetUserId && dmStore.activeId && dmStore.isConnected) {
    console.log("[DmPage] Restoring active conversation:", dmStore.activeId);
    dmStore.fetchMessages(dmStore.activeId);
  }
}

const selfId = computed(() => userStore.current?.id ?? 0);
const conversations = computed(() => dmStore.conversations);
const messages = computed(() => dmStore.messages);
const activeId = computed(() => dmStore.activeId);
const activeConv = computed(() =>
  dmStore.conversations.find((c) => c.id === dmStore.activeId)
);

const fetchMessages = (id: number | string) => dmStore.fetchMessages(id);
const send = (content: string, type: "text" | "image" = "text") =>
  dmStore.sendMessage(content, type);
</script>
