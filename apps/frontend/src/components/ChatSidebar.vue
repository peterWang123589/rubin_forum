<template>
  <div
    class="flex flex-col h-full bg-frog-darker/95 border-r border-frog/20 text-cream"
  >
    <!-- Header / Search -->
    <div class="p-4 border-b border-frog/10">
      <div class="relative group">
        <input
          v-model="searchQuery"
          type="text"
          placeholder="搜索联系人"
          class="w-full bg-frog/20 text-cream placeholder-cream/30 border border-frog/10 rounded-xl px-4 py-2.5 pl-10 text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-frog/30 transition-all font-medium"
        />
        <svg
          class="absolute left-3.5 top-3 w-4 h-4 text-cream/30 group-focus-within:text-emerald-400 transition-colors"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
      </div>
    </div>

    <!-- Conversation List -->
    <div class="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
      <div
        v-for="conv in filteredConversations"
        :key="conv.id"
        @click="$emit('select', conv.id)"
        class="group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border border-transparent"
        :class="
          activeId === conv.id
            ? 'bg-emerald-500/10 border-emerald-500/20 shadow-lg shadow-emerald-900/20'
            : 'hover:bg-white/5 hover:border-white/5'
        "
      >
        <div class="relative flex-shrink-0">
          <img
            :src="getPartner(conv).avatarUrl"
            class="w-11 h-11 rounded-full object-cover border-2 border-frog/30 bg-frog/50 group-hover:border-emerald-500/50 transition-colors"
            alt="avatar"
          />
        </div>

        <div class="flex-1 min-w-0">
          <div class="flex justify-between items-baseline mb-1">
            <h3
              class="font-bold text-cream text-[15px] truncate tracking-wide"
              :class="activeId === conv.id ? 'text-emerald-400' : ''"
            >
              {{ getPartner(conv).username }}
            </h3>
            <span
              class="text-[10px] text-cream/40 font-mono font-medium flex-shrink-0 ml-2"
            >
              {{ formatTime(conv.lastMessageAt) }}
            </span>
          </div>

          <div class="flex justify-between items-center gap-2">
            <p
              class="text-xs text-cream/50 truncate font-medium group-hover:text-cream/70 transition-colors flex-1"
            >
              {{ conv.lastMessageContent || "开始聊天..." }}
            </p>
            <span
              v-if="conv.unreadCount && conv.unreadCount > 0"
              class="min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1 flex-shrink-0"
            >
              {{ conv.unreadCount > 99 ? "99+" : conv.unreadCount }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import type { Conversation } from "@/stores/useDmStore";
import dayjs from "dayjs";
import { useUserStore } from "@/stores/useUserStore";

const props = defineProps<{
  conversations: Conversation[];
  activeId: number | null;
}>();

const emit = defineEmits(["select"]);
const searchQuery = ref("");
const userStore = useUserStore();

function getPartner(conv: Conversation) {
  if (conv.partner) return conv.partner;
  const selfId = userStore.current?.id;
  if (!selfId) return conv.user1;
  return conv.user1Id === selfId ? conv.user2 : conv.user1;
}

function formatTime(dateStr: string) {
  if (!dateStr) return "";
  const date = dayjs(dateStr);
  if (date.isSame(dayjs(), "day")) {
    return date.format("HH:mm");
  } else if (date.isSame(dayjs(), "year")) {
    return date.format("MM-DD");
  }
  return date.format("YYYY/MM/DD");
}

const filteredConversations = computed(() => {
  if (!searchQuery.value) return props.conversations;
  const q = searchQuery.value.toLowerCase();
  return props.conversations.filter((c) =>
    getPartner(c).username.toLowerCase().includes(q)
  );
});
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
</style>
