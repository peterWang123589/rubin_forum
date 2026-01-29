<template>
  <div class="space-y-3">
    <PostPreviewCard v-for="item in posts" :key="item.id" :post="item" />
  </div>
</template>

<script setup lang="ts">
import PostPreviewCard from "./PostPreviewCard.vue";
import type { PostItem } from "@/api/posts";
defineProps<{ posts: PostItem[] }>();
</script>
