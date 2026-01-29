<template>
  <div class="space-y-4">
    <div v-for="comment in comments" :key="comment.id" class="rounded-2xl border border-frog/40 bg-frog-dark/60 p-3">
      <div class="flex items-center gap-2 text-sm text-cream/80">
        <UiAvatar :size="32" :src="comment.author.avatarUrl" />
        <span class="font-semibold">{{ comment.author.username }}</span>
        <span>¡¤</span>
        <span>{{ comment.createdAt }}</span>
      </div>
      <p class="mt-2 text-sm leading-relaxed">{{ comment.content }}</p>
      <div v-if="comment.replies?.length" class="mt-3 space-y-2 border-l border-frog/40 pl-3">
        <div v-for="reply in comment.replies" :key="reply.id" class="text-sm text-cream/90">
          <span class="font-semibold">{{ reply.author.username }}</span>£º{{ reply.content }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { UiAvatar } from "@rubin-ui/core";
import type { Comment } from "@rubin-types/core";

defineProps<{ comments: Comment[] }>();
</script>
