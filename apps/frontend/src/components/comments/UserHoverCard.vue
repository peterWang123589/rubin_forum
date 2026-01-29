<template>
  <div
    class="bg-frog-darker border border-frog/20 rounded-xl shadow-2xl p-4 w-72 backdrop-blur-md"
  >
    <div class="flex items-start justify-between mb-4">
      <div class="flex gap-3">
        <img
          :src="user.avatarUrl"
          class="w-12 h-12 rounded-full border-2 border-frog/20 object-cover"
          alt="Avatar"
        />
        <div>
          <div class="flex items-center gap-2 mb-1">
            <h4 class="font-bold text-cream text-lg leading-none">
              {{ user.username }}
            </h4>
            <span
              v-if="user.level"
              class="text-[10px] px-1 bg-frog/30 rounded text-frog-light font-bold font-mono"
            >
              LV.{{ user.level }}
            </span>
          </div>
          <div
            v-if="user.tags && user.tags.length"
            class="flex gap-1 flex-wrap"
          >
            <span
              v-for="tag in user.tags"
              :key="tag"
              class="text-[10px] text-cream/50 bg-white/5 px-1 rounded"
            >
              {{ tag }}
            </span>
          </div>
          <div v-else class="text-xs text-cream/40 italic">
            {{ user.bio || "这个人很懒，什么都没写" }}
          </div>
        </div>
      </div>
    </div>

    <div class="flex gap-2 mb-4">
      <button
        v-if="!isSelf"
        @click="toggleFollow"
        :class="[
          'flex-1 font-bold py-1.5 rounded-lg text-sm transition-colors',
          isFollowing
            ? 'bg-white/10 text-cream/50 hover:bg-white/20'
            : 'bg-emerald-500 hover:bg-emerald-400 text-frog-darker',
        ]"
      >
        {{ isFollowing ? "已关注" : "关注" }}
      </button>
      <button
        @click="goToDm"
        :disabled="isSelf"
        class="flex-1 border border-frog/30 font-medium py-1.5 rounded-lg text-sm transition-colors"
        :class="
          isSelf
            ? 'opacity-50 cursor-not-allowed text-cream/30 border-frog/10'
            : 'hover:border-emerald-400 hover:text-emerald-400 text-cream/70'
        "
      >
        {{ isSelf ? "自己" : "私信" }}
      </button>
    </div>

    <div class="flex justify-around border-t border-frog/10 pt-3 text-center">
      <div>
        <div class="text-cream font-bold">{{ followingCount }}</div>
        <div class="text-xs text-cream/40">关注</div>
      </div>
      <div>
        <div class="text-cream font-bold">{{ followerCount }}</div>
        <div class="text-xs text-cream/40">粉丝</div>
      </div>
      <div>
        <div class="text-cream font-bold">{{ user.likeCount ?? 0 }}</div>
        <div class="text-xs text-cream/40">获赞</div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CommentUser } from "@/types/comment";

const props = defineProps<{
  user: CommentUser & { likeCount?: number }; // Extend slightly for mock count if needed
}>();

import { useRouter } from "vue-router";
import { useUserStore } from "@/stores/useUserStore";
import { computed, ref, onMounted } from "vue";
import { checkIsFollowing, followUser, unfollowUser } from "@/api/users";
import { useToast } from "@/composables/useToast";

const router = useRouter();
const userStore = useUserStore();
const toast = useToast();

const isFollowing = ref(false);
const followerCount = ref(props.user.followerCount ?? 0);
const followingCount = ref(props.user.followingCount ?? 0);

const isSelf = computed(() => {
  return userStore.current?.id === props.user.id;
});

onMounted(async () => {
  if (userStore.isAuthenticated && !isSelf.value) {
    try {
      const data = await checkIsFollowing(props.user.id);
      isFollowing.value = data.isFollowing;
      followerCount.value = data.followerCount;
      followingCount.value = data.followingCount;
    } catch (e) {
      console.error("Failed to check follow status", e);
    }
  }
});

const toggleFollow = async () => {
  if (!userStore.isAuthenticated) {
    toast.show("请先登录", "info");
    router.push("/login");
    return;
  }

  try {
    if (isFollowing.value) {
      await unfollowUser(props.user.id);
      isFollowing.value = false;
      followerCount.value = Math.max(0, followerCount.value - 1);
      userStore.fetchCurrentUser(); // Sync my following count
      toast.show("已取消关注", "success");
    } else {
      await followUser(props.user.id);
      isFollowing.value = true;
      followerCount.value++;
      userStore.fetchCurrentUser(); // Sync my following count
      toast.show("关注成功", "success");
    }
  } catch (e) {
    toast.show("操作失败，请重试", "error");
  }
};

const goToDm = () => {
  router.push({ path: "/dm", query: { userId: props.user.id } });
};
</script>
