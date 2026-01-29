<template>
  <div class="author-card rounded-xl border border-frog/40 bg-frog-dark/80 p-4">
    <!-- Author Info -->
    <div class="flex items-center gap-3 mb-4">
      <UiAvatar :src="author?.avatar" :size="48" />
      <div class="flex-1 min-w-0">
        <div class="font-semibold text-cream truncate">
          {{ author?.username || "匿名用户" }}
        </div>
        <div class="text-sm text-cream/60">
          {{ author?.bio || "这个人很懒，什么都没写" }}
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div
      class="flex justify-around text-center mb-4 py-3 border-y border-frog/20"
    >
      <div>
        <div class="text-lg font-bold text-cream">{{ stats.posts }}</div>
        <div class="text-xs text-cream/60">文章</div>
      </div>
      <div>
        <div class="text-lg font-bold text-cream">
          {{ formatCount(stats.views) }}
        </div>
        <div class="text-xs text-cream/60">阅读</div>
      </div>
      <div>
        <div class="text-lg font-bold text-cream">{{ stats.followers }}</div>
        <div class="text-xs text-cream/60">粉丝</div>
      </div>
    </div>

    <!-- Action Buttons (only show for other users) -->
    <div v-if="!isOwner" class="flex gap-2">
      <UiButton
        class="flex-1"
        :variant="isFollowing ? 'outline' : 'primary'"
        @click="handleFollow"
      >
        {{ isFollowing ? "已关注" : "关注" }}
      </UiButton>
      <UiButton variant="outline" class="flex-1" @click="handleMessage">
        私信
      </UiButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { UiAvatar, UiButton } from "@rubin-ui/core";

interface Author {
  id: number;
  username: string;
  avatar?: string;
  bio?: string;
}

const props = defineProps<{
  author?: Author | null;
  isOwner?: boolean;
}>();

const emit = defineEmits<{
  (e: "follow"): void;
  (e: "message"): void;
}>();

// Placeholder stats - in real app, fetch from API
const stats = computed(() => ({
  posts: 0,
  views: 0,
  followers: 0,
}));

const isFollowing = ref(false);

const formatCount = (count: number) => {
  if (count >= 10000) return (count / 10000).toFixed(1) + "万";
  if (count >= 1000) return (count / 1000).toFixed(1) + "k";
  return count.toString();
};

const handleFollow = () => {
  isFollowing.value = !isFollowing.value;
  emit("follow");
};

const handleMessage = () => {
  emit("message");
};
</script>

<style scoped>
.author-card {
  backdrop-filter: blur(8px);
}
</style>
