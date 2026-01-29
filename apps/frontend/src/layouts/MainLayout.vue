<template>
  <div class="min-h-screen bg-frog-dark/80 text-cream">
    <header
      class="sticky top-0 z-20 bg-frog-dark/90 border-b border-frog/40 backdrop-blur"
    >
      <div class="mx-auto flex max-w-6xl items-center gap-3 px-6 py-3">
        <router-link
          to="/home"
          class="flex items-center gap-2 hover:opacity-80 transition"
        >
          <UiAvatar :size="44" />
          <div class="text-lg font-bold">暗绿论坛</div>
        </router-link>
        <UiInput v-model="keyword" placeholder="搜索帖子/用户" class="flex-1" />
        <UiButton variant="outline" @click="goLogin" v-if="!isAuth"
          >登录</UiButton
        >
        <UiButton @click="goRegister" v-if="!isAuth">注册</UiButton>
        <!-- Authenticated State -->
        <template v-else>
          <!-- Post Button: Edit if on own post, otherwise Create -->
          <button
            @click="handlePostAction"
            class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition hover:bg-frog-light/20 text-frog-light"
            :title="isOwnPost ? '修改文章' : '发布文章'"
          >
            <FileEdit v-if="isOwnPost" class="w-4 h-4" />
            <FilePlus v-else class="w-4 h-4" />
            <span class="hidden sm:inline">{{
              isOwnPost ? "修改" : "发布"
            }}</span>
          </button>
          <NotificationMenu />
          <UserAvatarMenu />
          <UiButton variant="outline" @click="handleLogout">退出</UiButton>
        </template>
      </div>
      <div class="mx-auto flex max-w-6xl gap-3 px-6 pb-3">
        <UiChip
          v-for="tab in tabs"
          :key="tab"
          :active="activeTab === tab"
          @toggle="handleTabClick(tab)"
          >{{ tab }}</UiChip
        >
      </div>
    </header>
    <main class="mx-auto max-w-6xl px-4 py-6">
      <slot />
    </main>
    <FloatingToolbar />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { UiAvatar, UiButton, UiChip, UiInput } from "@rubin-ui/core";
import { FileEdit, FilePlus } from "lucide-vue-next";
import UserAvatarMenu from "@/components/UserAvatarMenu.vue";
import NotificationMenu from "@/components/NotificationMenu.vue";
import FloatingToolbar from "@/components/FloatingToolbar.vue";
import { useUserStore } from "@/stores/useUserStore";
import { usePostStore } from "@/stores/usePostStore";

const keyword = ref("");
const tabs = ["首页", "分类", "热门", "帮助"];
const activeTab = ref(tabs[0]);
const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const postStore = usePostStore();
const isAuth = computed(() => userStore.isAuthenticated);

// Check if current page is a thread detail page and user is the author
const isOwnPost = computed(() => {
  // Match /threads/:id path
  if (!route.path.startsWith("/threads/")) return false;
  const postId = Number(route.params.id);
  const post = postStore.current;
  if (!post || post.id !== postId) return false;
  return post.authorId === userStore.current?.id;
});

const currentPostId = computed(() => {
  if (!route.path.startsWith("/threads/")) return null;
  return Number(route.params.id);
});

const goLogin = () => router.push("/login");
const goRegister = () => router.push("/register");
const handleLogout = () => {
  userStore.logout();
  router.replace("/login");
};

// Handle post action: create new or edit existing
const handlePostAction = () => {
  if (isOwnPost.value && currentPostId.value) {
    router.push(`/post/edit/${currentPostId.value}`);
  } else {
    router.push("/post/create");
  }
};

// Handle tab click with routing
const handleTabClick = (tab: string) => {
  activeTab.value = tab;
  if (tab === "首页") {
    router.push("/home");
  }
  // TODO: Add routing for other tabs when implemented
};
</script>
