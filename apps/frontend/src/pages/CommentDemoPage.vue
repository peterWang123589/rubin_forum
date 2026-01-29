<template>
  <div class="min-h-screen bg-frog-darker py-10 px-4">
    <div class="max-w-4xl mx-auto">
      <h1 class="text-3xl font-bold text-cream mb-8">评论组件展示</h1>

      <UiCard class="bg-frog-dark/40 border-frog/20 p-6 md:p-8">
        <CommentList :comments="comments" :total="67" />
      </UiCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { UiCard } from "@rubin-ui/core";
import CommentList from "@/components/comments/CommentList.vue";
import { MOCK_COMMENTS } from "@/mocks/comments";

const comments = ref(MOCK_COMMENTS);
</script>
