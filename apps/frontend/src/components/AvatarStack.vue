<template>
  <div class="flex -space-x-3">
    <UiAvatar
      v-for="(user, idx) in users"
      :key="user.id"
      :src="user.avatarUrl"
      :alt="user.username"
      :size="size"
      class="ring-2 ring-frog-dark"
      :style="{ zIndex: users.length - idx }"
    />
  </div>
</template>

<script setup lang="ts">
import { UiAvatar } from "@rubin-ui/core";
import type { User } from "@rubin-types/core";

defineProps<{ users: User[]; size?: number }>();
</script>
