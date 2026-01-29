import { defineStore } from 'pinia';
import { ref } from 'vue';
import { uploadFile } from '@/api/upload';
import { updateProfile } from '@/api/profile';
import { useUserStore } from './useUserStore';
import type { User } from '@rubin-types/core';

export const useProfileStore = defineStore('profile', () => {
  const avatarPreview = ref<string | null>(null);
  const userStore = useUserStore();

  async function uploadAvatar(file: File) {
    const res = await uploadFile(file);
    avatarPreview.value = res.url;
    const updated = await updateProfile({ avatarUrl: res.url });
    applyUser(updated);
    return res.url;
  }

  function setAvatarPreview(url: string | null) {
    avatarPreview.value = url;
  }

  function applyUser(user: User | null) {
    if (!user) return;
    if (userStore.current) {
      // current 是 ref
      // @ts-ignore
      userStore.current = { ...(userStore.current as any), ...user };
    }
  }

  return {
    avatarPreview,
    uploadAvatar,
    setAvatarPreview,
  };
}, { persist: true });
