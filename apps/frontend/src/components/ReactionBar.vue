<template>
  <div class="flex items-center gap-3 text-sm text-cream/80">
    <UiIconButton @click="$emit('like')"><Heart class="h-4 w-4" /></UiIconButton>
    <span>{{ likes }}</span>
    <UiIconButton @click="$emit('bookmark')"><Bookmark class="h-4 w-4" /></UiIconButton>
    <span>{{ bookmarks }}</span>
    <UiIconButton @click="$emit('comment')"><MessageSquare class="h-4 w-4" /></UiIconButton>
    <span>{{ comments }}</span>
  </div>
</template>

<script setup lang="ts">
import { Bookmark, Heart, MessageSquare } from "lucide-vue-next";
import { UiIconButton } from "@rubin-ui/core";

defineProps<{ likes?: number; comments?: number; bookmarks?: number }>();
defineEmits<{ (e: 'like'): void; (e: 'bookmark'): void; (e: 'comment'): void }>();
</script>
