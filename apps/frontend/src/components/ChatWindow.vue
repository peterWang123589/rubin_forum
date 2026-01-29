<template>
  <div class="flex flex-col h-full bg-frog-darker text-cream relative">
    <!-- Loading State -->
    <div
      v-if="loading"
      class="flex-1 flex items-center justify-center text-cream/50"
    >
      <div class="flex flex-col items-center gap-3">
        <svg
          class="animate-spin h-8 w-8 text-emerald-500"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <span>正在连接聊天...</span>
      </div>
    </div>

    <div v-else-if="conversation" class="flex-1 flex flex-col h-full">
      <!-- ... existing header ... -->
      <!-- Header -->
      <div
        class="h-16 px-6 border-b border-frog/20 flex items-center justify-between bg-frog-darker/95 backdrop-blur z-10"
      >
        <div class="flex items-center gap-3">
          <h2 class="font-bold text-lg tracking-wide">
            {{ partner.username }}
          </h2>
          <!-- You can add status indicator here -->
        </div>
        <button class="text-cream/50 hover:text-white transition-colors">
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
            />
          </svg>
        </button>
      </div>

      <!-- Messages Area -->
      <div
        class="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar"
        ref="messagesRef"
      >
        <div
          v-for="msg in messages"
          :key="msg.id || msg.tempId"
          class="flex gap-3"
          :class="isSelf(msg) ? 'flex-row-reverse' : ''"
        >
          <!-- Avatar -->
          <img
            :src="
              isSelf(msg) ? userStore.current?.avatarUrl : partner.avatarUrl
            "
            class="w-9 h-9 rounded-full object-cover border border-frog/30 bg-frog/50 mt-1"
          />

          <!-- Bubble -->
          <div
            class="flex flex-col max-w-[70%]"
            :class="isSelf(msg) ? 'items-end' : 'items-start'"
          >
            <div
              class="flex items-end gap-2"
              :class="isSelf(msg) ? 'flex-row' : ''"
            >
              <!-- Read Status Indicator (Only for self messages) -->
              <div
                v-if="isSelf(msg)"
                class="flex flex-col justify-end h-full mb-[2px]"
              >
                <!-- Read: Clearer Gray Border -->
                <div
                  v-if="msg.isRead"
                  class="w-[36px] h-[36px] rounded-full border-2 border-gray-500/80 flex items-center justify-center bg-transparent"
                >
                  <span class="text-[10px] text-gray-300 font-bold scale-90"
                    >已读</span
                  >
                </div>
                <!-- Unread: Solid Theme Emerald -->
                <div
                  v-else
                  class="w-[36px] h-[36px] rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/20"
                >
                  <span class="text-[10px] text-frog-darker font-black scale-90"
                    >未读</span
                  >
                </div>
              </div>

              <!-- Content Bubble -->
              <div
                class="px-4 py-2.5 rounded-2xl text-[15px] leading-relaxed break-words shadow-sm self-end"
                :class="[
                  isSelf(msg)
                    ? 'bg-emerald-500 text-frog-darker rounded-tr-sm font-medium'
                    : 'bg-white/10 text-cream/90 rounded-tl-sm border border-white/5',
                ]"
              >
                <template v-if="msg.type === 'image'">
                  <img
                    :src="msg.content"
                    class="max-w-full rounded-lg cursor-pointer"
                    @click="openImage(msg.content)"
                  />
                </template>
                <template v-else>
                  {{ msg.content }}
                </template>
              </div>
            </div>

            <span class="text-[10px] text-cream/30 mt-1 px-1 font-mono">
              {{ formatTime(msg.createdAt) }}
            </span>
          </div>
        </div>
      </div>

      <!-- Input Area -->
      <div class="p-4 bg-frog-darker border-t border-frog/20">
        <!-- Toolbar -->
        <div class="flex items-center gap-4 mb-3 px-2">
          <!-- Emoji -->
          <div class="relative">
            <button
              @click="showEmoji = !showEmoji"
              class="text-cream/50 hover:text-emerald-400 transition-colors p-1 rounded-lg hover:bg-white/5"
            >
              <svg
                class="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </button>
            <!-- Emoji Picker Popover -->
            <div
              v-if="showEmoji"
              class="absolute bottom-10 left-0 z-50 shadow-2xl rounded-xl overflow-hidden border border-frog/20"
            >
              <EmojiPicker
                :native="true"
                theme="dark"
                @select="onEmojiSelect"
              />
            </div>
          </div>

          <!-- Image -->
          <button
            @click="triggerImageUpload"
            class="text-cream/50 hover:text-emerald-400 transition-colors p-1 rounded-lg hover:bg-white/5"
          >
            <svg
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </button>
          <input
            type="file"
            ref="fileInput"
            class="hidden"
            accept="image/*"
            @change="handleFileUpload"
          />
        </div>

        <!-- Textarea -->
        <div class="relative">
          <textarea
            v-model="inputContent"
            @keydown.enter.prevent="handleEnter"
            placeholder="Type a message..."
            rows="3"
            class="w-full bg-frog/20 text-cream placeholder-cream/30 border border-frog/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 focus:bg-frog/30 transition-all resize-none custom-scrollbar"
          ></textarea>

          <div class="flex justify-between items-center mt-2 px-1">
            <span class="text-xs text-cream/30">按 Enter 发送</span>
            <button
              @click="sendMessage"
              :disabled="!inputContent.trim()"
              class="bg-emerald-500 hover:bg-emerald-400 text-frog-darker font-bold py-1.5 px-6 rounded-lg text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-emerald-500/20"
            >
              发送
            </button>
          </div>
        </div>
      </div>
    </div>

    <div
      v-else
      class="flex-1 flex items-center justify-center text-cream/30 italic"
    >
      <div class="text-center">
        <svg
          class="w-16 h-16 mx-auto mb-4 opacity-50"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <p>选择一个联系人开始聊天</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onUnmounted } from "vue";
import type { Conversation, Message } from "@/stores/useDmStore";
import { useUserStore } from "@/stores/useUserStore";
import dayjs from "dayjs";
import EmojiPicker from "vue3-emoji-picker";
import "vue3-emoji-picker/css";
import { uploadFile } from "@/api/upload";
import { useToast } from "@/composables/useToast";

const props = defineProps<{
  conversation?: Conversation;
  messages: Message[];
  selfId: number;
  loading?: boolean;
}>();

const emit = defineEmits(["send"]);
const userStore = useUserStore();
const toast = useToast();

const inputContent = ref("");
const messagesRef = ref<HTMLDivElement>();
const fileInput = ref<HTMLInputElement>();
const showEmoji = ref(false);

const partner = computed(() => {
  if (!props.conversation) return { username: "Chat", avatarUrl: "" };
  if (props.conversation.partner) return props.conversation.partner;
  return props.conversation.user1Id === props.selfId
    ? props.conversation.user2
    : props.conversation.user1;
});

function isSelf(msg: Message) {
  return msg.senderId === props.selfId;
}

function formatTime(dateStr: string) {
  return dayjs(dateStr).format("MM-DD HH:mm");
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight;
    }
  });
}

function handleEnter(e: KeyboardEvent) {
  if (!e.shiftKey) {
    sendMessage();
  }
}

function sendMessage() {
  if (!inputContent.value.trim()) return;
  emit("send", inputContent.value);
  inputContent.value = "";
  scrollToBottom();
}

// Emoji
function onEmojiSelect(emoji: any) {
  inputContent.value += emoji.i;
  showEmoji.value = false;
}

// Image Upload
function triggerImageUpload() {
  fileInput.value?.click();
}

async function handleFileUpload(e: Event) {
  const files = (e.target as HTMLInputElement).files;
  if (!files || !files.length) return;

  const file = files[0];
  try {
    const res = await uploadFile(file);
    // Send message with type=image
    // Note: Parent emit expects (content), we need to update parent to handle type?
    // Store.sendMessage accepts (content, type).
    // Let's modify usage in DmPage/ChatWindow interaction.
    // Or just call store directly?
    // Props passed 'send' function which calls store.send(text).
    // We should fix DmPage to pass (text, type).

    // Actually, I can allow the emit to pass an object or 2 args.
    // But DmPage handles it. Let's fix DmPage next.
    // For now, I'll emit specific event "send-image" or just overload "send"
    emit("send", res.url, "image"); // Passing 2 args
  } catch (err) {
    toast.show("图片上传失败", "error");
  } finally {
    if (fileInput.value) fileInput.value.value = "";
  }
}

function openImage(url: string) {
  window.open(url, "_blank");
}

watch(() => props.messages.length, scrollToBottom);
watch(() => props.conversation?.id, scrollToBottom);

// Click outside to close emoji
// (Simplified)
</script>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.2);
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
</style>
