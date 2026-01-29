<template>
  <HoverCardRoot :open-delay="200" :close-delay="300">
    <HoverCardTrigger
      class="outline-none cursor-pointer rounded-full border-2 border-transparent hover:border-emerald-500/50 data-[state=open]:border-emerald-500 transition-all flex items-center justify-center p-[2px]"
    >
      <UiAvatar
        :src="userStore.current?.avatarUrl"
        :alt="userStore.current?.username"
        :size="40"
      />
    </HoverCardTrigger>

    <HoverCardPortal>
      <HoverCardContent
        class="z-50 w-80 bg-[#161b22] border border-gray-700/50 rounded-xl shadow-2xl text-white animate-in fade-in zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 overflow-hidden"
        :side-offset="8"
      >
        <HoverCardArrow
          class="fill-[#161b22] stroke-gray-700/50"
          :width="12"
          :height="6"
        />

        <!-- Header Section -->
        <div
          class="p-6 pb-4 border-b border-gray-700/50 relative overflow-hidden"
        >
          <!-- Background decoration -->
          <div
            class="absolute top-0 left-0 w-full h-16 bg-gradient-to-b from-emerald-500/10 to-transparent pointer-events-none"
          ></div>

          <div class="flex items-start gap-4 relative z-10">
            <UiAvatar
              :src="userStore.current?.avatarUrl"
              :alt="userStore.current?.username"
              :size="64"
              class="border-2 border-gray-800 shadow-lg"
            />
            <div class="flex-1 min-w-0 pt-1">
              <h3 class="font-bold text-lg truncate text-white">
                {{ userStore.current?.username || "用户" }}
              </h3>
              <div class="flex items-center gap-2 mt-1">
                <!-- Level Badge (Static for now) -->
                <span
                  class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
                  >LV.1</span
                >
                <span class="text-xs text-gray-400">矿石: 0</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Section -->
        <div
          class="grid grid-cols-3 gap-1 p-2 border-b border-gray-700/50 bg-black/20"
        >
          <div
            class="text-center cursor-pointer hover:text-emerald-400 transition-colors py-2 rounded-lg hover:bg-white/5"
          >
            <div class="font-bold text-lg leading-tight text-white">
              {{ userStore.current?.followingCount || 0 }}
            </div>
            <div class="text-xs text-gray-400">关注</div>
          </div>
          <div
            class="text-center cursor-pointer hover:text-emerald-400 transition-colors py-2 rounded-lg hover:bg-white/5"
          >
            <div class="font-bold text-lg leading-tight text-white">
              {{ userStore.current?.followerCount || 0 }}
            </div>
            <div class="text-xs text-gray-400">粉丝</div>
          </div>
          <div
            class="text-center cursor-pointer hover:text-emerald-400 transition-colors py-2 rounded-lg hover:bg-white/5"
          >
            <div class="font-bold text-lg leading-tight text-white">0</div>
            <div class="text-xs text-gray-400">收藏</div>
          </div>
        </div>

        <!-- Menu Grid -->
        <div class="p-2 grid grid-cols-3 gap-1">
          <button
            @click="router.push(`/profile/${userStore.current?.id}`)"
            class="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-colors group"
          >
            <UserIcon
              class="w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors"
            />
            <span class="text-xs text-gray-400 group-hover:text-white"
              >我的主页</span
            >
          </button>
          <button
            class="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-colors group"
          >
            <GiftIcon
              class="w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors"
            />
            <span class="text-xs text-gray-400 group-hover:text-white"
              >成长福利</span
            >
          </button>
          <button
            @click="router.push('/history')"
            class="flex flex-col items-center justify-center gap-2 p-3 rounded-lg hover:bg-white/5 transition-colors group"
          >
            <FootprintsIcon
              class="w-5 h-5 text-gray-400 group-hover:text-emerald-400 transition-colors"
            />
            <span class="text-xs text-gray-400 group-hover:text-white"
              >我的足迹</span
            >
          </button>
        </div>

        <!-- Footer -->
        <div
          class="p-2 mt-1 border-t border-gray-700/50 flex items-center justify-between bg-black/20"
        >
          <button
            class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <SettingsIcon class="w-4 h-4" />
            我的设置
          </button>
          <button
            @click="handleLogout"
            class="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOutIcon class="w-4 h-4" />
            退出登录
          </button>
        </div>
      </HoverCardContent>
    </HoverCardPortal>
  </HoverCardRoot>
</template>

<script setup lang="ts">
import {
  HoverCardRoot,
  HoverCardTrigger,
  HoverCardPortal,
  HoverCardContent,
  HoverCardArrow,
} from "reka-ui";
import { UiAvatar } from "@rubin-ui/core";
import { useUserStore } from "@/stores/useUserStore";
import { useRouter } from "vue-router";
import {
  User as UserIcon,
  Gift as GiftIcon,
  Footprints as FootprintsIcon,
  Settings as SettingsIcon,
  LogOut as LogOutIcon,
} from "lucide-vue-next";

const userStore = useUserStore();
const router = useRouter();

const handleLogout = () => {
  userStore.logout();
  router.replace("/login");
};
</script>
