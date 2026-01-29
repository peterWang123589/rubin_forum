<template>
  <HoverCardRoot :open-delay="200" :close-delay="300">
    <HoverCardTrigger
      class="relative outline-none cursor-pointer rounded-full border-2 border-transparent hover:bg-white/10 hover:border-emerald-500/50 data-[state=open]:border-emerald-500 transition-all flex items-center justify-center w-10 h-10 group"
    >
      <BellIcon
        class="w-5 h-5 text-gray-400 group-hover:text-white transition-colors"
      />
      <span
        v-if="notificationStore.totalAllUnread > 0"
        class="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#161b22]"
      ></span>
    </HoverCardTrigger>

    <HoverCardPortal>
      <HoverCardContent
        class="z-50 w-48 bg-[#161b22] border border-gray-700/50 rounded-xl shadow-2xl text-white animate-in fade-in zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 overflow-hidden"
        :side-offset="8"
      >
        <HoverCardArrow
          class="fill-[#161b22] stroke-gray-700/50"
          :width="12"
          :height="6"
        />

        <div class="p-1 flex flex-col gap-0.5">
          <button
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-left w-full"
            @click="router.push('/notifications/comments')"
          >
            <span>评论</span>
            <span
              v-if="notificationStore.unreadComments > 0"
              class="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full"
              >{{ notificationStore.unreadComments }}</span
            >
          </button>
          <button
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-left w-full"
            @click="router.push('/notifications/likes')"
          >
            <span>赞和收藏</span>
            <span
              v-if="notificationStore.unreadLikes > 0"
              class="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full"
              >{{ notificationStore.unreadLikes }}</span
            >
          </button>
          <button
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-left w-full"
            @click="router.push('/notifications/followers')"
          >
            <span>新增粉丝</span>
            <span
              v-if="notificationStore.unreadFollowers > 0"
              class="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full"
              >{{ notificationStore.unreadFollowers }}</span
            >
          </button>
          <button
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-left w-full"
            @click="router.push('/dm')"
          >
            <span>私信</span>
            <span
              v-if="notificationStore.unreadDms > 0"
              class="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full"
              >{{ notificationStore.unreadDms }}</span
            >
          </button>
          <button
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors text-left w-full"
            @click="router.push('/notifications/system')"
          >
            <span>系统通知</span>
            <span
              v-if="notificationStore.unreadSystem > 0"
              class="ml-auto text-xs bg-red-500 text-white px-1.5 py-0.5 rounded-full"
              >{{ notificationStore.unreadSystem }}</span
            >
          </button>
        </div>
      </HoverCardContent>
    </HoverCardPortal>
  </HoverCardRoot>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import {
  HoverCardRoot,
  HoverCardTrigger,
  HoverCardPortal,
  HoverCardContent,
  HoverCardArrow,
} from "reka-ui";
import { Bell as BellIcon } from "lucide-vue-next";
import { useNotificationStore } from "../stores/useNotificationStore";
import { useRouter } from "vue-router";

const notificationStore = useNotificationStore();
const router = useRouter();

onMounted(() => {
  notificationStore.fetchUnreadStats();
});
</script>
