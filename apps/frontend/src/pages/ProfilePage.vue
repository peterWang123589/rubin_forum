<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Profile Header -->
    <div
      class="rounded-2xl border border-frog/40 bg-frog-dark/70 p-6 flex items-center gap-4"
    >
      <UiAvatar :size="72" :src="profileUser?.avatarUrl" />
      <div class="flex-1">
        <h1 class="text-xl font-bold text-cream">
          {{ profileUser?.nickname || profileUser?.username || "用户" }}
        </h1>
        <p class="text-sm text-cream/60 mt-1">
          {{ profileUser?.title || "这个人很懒，什么都没写~" }}
        </p>
      </div>
      <router-link
        v-if="isOwner"
        to="/profile/edit"
        class="px-4 py-2 text-sm border border-frog/40 rounded-lg text-cream/80 hover:bg-frog/10 transition"
      >
        编辑资料
      </router-link>
    </div>

    <!-- Tabs Navigation -->
    <TabsRoot v-model="activeTab" class="space-y-4">
      <TabsList
        class="flex gap-1 border-b border-frog/30 pb-1"
        aria-label="Profile tabs"
      >
        <TabsTrigger
          v-for="tab in tabs"
          :key="tab.value"
          :value="tab.value"
          class="px-4 py-2 text-sm rounded-t-lg transition"
          :class="
            activeTab === tab.value
              ? 'text-frog-light border-b-2 border-frog-light bg-frog/10'
              : 'text-cream/60 hover:text-cream hover:bg-frog/5'
          "
        >
          {{ tab.label }}
        </TabsTrigger>
      </TabsList>

      <!-- Tab Content: Posts -->
      <TabsContent value="posts" class="outline-none">
        <UserPostList :user-id="userId" :is-owner="isOwner" />
      </TabsContent>

      <!-- Tab Content: Other (Coming Soon) -->
      <TabsContent
        v-for="tab in comingSoonTabs"
        :key="tab"
        :value="tab"
        class="outline-none"
      >
        <div
          class="text-center py-20 text-cream/50 rounded-xl border border-frog/20 bg-frog-dark/40"
        >
          <div class="text-4xl mb-4">🚧</div>
          <p>功能开发中，敬请期待...</p>
        </div>
      </TabsContent>
    </TabsRoot>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from "reka-ui";
import { UiAvatar } from "@rubin-ui/core";
import UserPostList from "@/components/profile/UserPostList.vue";
import { useUserStore } from "@/stores/useUserStore";
import http from "@/api/http";

const route = useRoute();
const userStore = useUserStore();

// User ID from route params
const userId = computed(() => Number(route.params.userId));

// Check if viewing own profile
const isOwner = computed(() => userStore.current?.id === userId.value);

// Profile user data
const profileUser = ref<any>(null);

// Tabs configuration
const tabs = [
  { value: "activity", label: "动态" },
  { value: "posts", label: "文章" },
  { value: "columns", label: "专栏" },
  { value: "pins", label: "沸点" },
  { value: "collections", label: "收藏集" },
];

const comingSoonTabs = ["activity", "columns", "pins", "collections"];
const activeTab = ref("posts");

// Fetch profile user info
onMounted(async () => {
  try {
    const res = await http.get(`/users/${userId.value}`);
    profileUser.value = res.data;
  } catch (err) {
    console.error("Failed to fetch user profile:", err);
  }
});
</script>
