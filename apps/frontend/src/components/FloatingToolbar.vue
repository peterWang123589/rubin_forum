<template>
  <div class="fixed bottom-8 right-8 flex flex-col gap-3 z-50">
    <!-- Back to Top Button -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="transform translate-y-4 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform translate-y-4 opacity-0"
    >
      <button
        v-if="showBackToTop"
        @click="scrollToTop"
        class="w-12 h-12 flex items-center justify-center bg-emerald-500 text-white rounded-full shadow-lg hover:bg-emerald-400 transition-all transform hover:scale-110 active:scale-95 group"
        title="回到顶部"
      >
        <ArrowUp class="w-6 h-6" />
      </button>
    </Transition>

    <!-- More Button -->
    <button
      class="w-12 h-12 flex items-center justify-center bg-[#1c2128] border border-gray-700 text-gray-200 rounded-full shadow-lg hover:text-white hover:bg-[#2d333b] transition-all transform hover:scale-110 active:scale-95"
    >
      <MoreHorizontal class="w-6 h-6" />
    </button>

    <!-- Feedback Button (Tuxiaochao) -->
    <a
      :href="feedbackUrl"
      target="_blank"
      class="w-12 h-12 flex items-center justify-center bg-[#1c2128] border border-gray-700 text-gray-200 rounded-full shadow-lg hover:text-emerald-400 hover:border-emerald-500/50 transition-all transform hover:scale-110 active:scale-95"
      title="反馈与建议"
    >
      <MessageSquare class="w-6 h-6" />
    </a>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from "vue";
import { ArrowUp, MessageSquare, MoreHorizontal } from "lucide-vue-next";
import { useUserStore } from "@/stores/useUserStore";

const userStore = useUserStore();
const showBackToTop = ref(false);

// Basic MD5 helper for Tuxiaochao signature
const md5 = (string: string) => {
  function md5cycle(x: any, k: any) {
    var a = x[0],
      b = x[1],
      c = x[2],
      d = x[3];
    a = ff(a, b, c, d, k[0], 7, -680876936);
    d = ff(d, a, b, c, k[1], 12, -389564586);
    c = ff(c, d, a, b, k[2], 17, 606105819);
    b = ff(b, c, d, a, k[3], 22, -1044525330);
    a = ff(a, b, c, d, k[4], 7, -176418897);
    d = ff(d, a, b, c, k[5], 12, 1200080426);
    c = ff(c, d, a, b, k[6], 17, -1473231341);
    b = ff(b, c, d, a, k[7], 22, -45705983);
    a = ff(a, b, c, d, k[8], 7, 1770035416);
    d = ff(d, a, b, c, k[9], 12, -1958414417);
    c = ff(c, d, a, b, k[10], 17, -42063);
    b = ff(b, c, d, a, k[11], 22, -1990404162);
    a = ff(a, b, c, d, k[12], 7, 1804603682);
    d = ff(d, a, b, c, k[13], 12, -40341101);
    c = ff(c, d, a, b, k[14], 17, -1502002290);
    b = ff(b, c, d, a, k[15], 22, 1236535329);
    a = gg(a, b, c, d, k[1], 5, -165796510);
    d = gg(d, a, b, c, k[6], 9, -1069501632);
    c = gg(c, d, a, b, k[11], 14, 643717713);
    b = gg(b, c, d, a, k[0], 20, -373897302);
    a = gg(a, b, c, d, k[5], 5, -701558691);
    d = gg(d, a, b, c, k[10], 9, 38016083);
    c = gg(c, d, a, b, k[15], 14, -660478335);
    b = gg(b, c, d, a, k[4], 20, -405537848);
    a = gg(a, b, c, d, k[9], 5, 568446438);
    d = gg(d, a, b, c, k[14], 9, -1019803690);
    c = gg(c, d, a, b, k[3], 14, -187363961);
    b = gg(b, c, d, a, k[8], 20, 1163531501);
    a = gg(a, b, c, d, k[13], 5, -1444681467);
    d = gg(d, a, b, c, k[2], 9, -51403784);
    c = gg(c, d, a, b, k[7], 14, 1735328473);
    b = gg(b, c, d, a, k[12], 20, -1926607734);
    a = hh(a, b, c, d, k[5], 4, -378558);
    d = hh(d, a, b, c, k[8], 11, -2022574463);
    c = hh(c, d, a, b, k[11], 16, 1839030562);
    b = hh(b, c, d, a, k[14], 23, -35309556);
    a = hh(a, b, c, d, k[1], 4, -1530992060);
    d = hh(d, a, b, c, k[4], 11, 1272893353);
    c = hh(c, d, a, b, k[7], 16, -155497632);
    b = hh(b, c, d, a, k[10], 23, -1094730640);
    a = hh(a, b, c, d, k[13], 4, 681279174);
    d = hh(d, a, b, c, k[0], 11, -358537222);
    c = hh(c, d, a, b, k[3], 16, -722521979);
    b = hh(b, c, d, a, k[6], 23, 76029189);
    a = hh(a, b, c, d, k[9], 4, -640364487);
    d = hh(d, a, b, c, k[12], 11, -421815835);
    c = hh(c, d, a, b, k[15], 16, 530742520);
    b = hh(b, c, d, a, k[2], 23, -995338651);
    a = ii(a, b, c, d, k[0], 6, -198630844);
    d = ii(d, a, b, c, k[7], 10, 1126891415);
    c = ii(c, d, a, b, k[14], 15, -1416354905);
    b = ii(b, c, d, a, k[5], 21, -57434055);
    a = ii(a, b, c, d, k[12], 6, 1700485571);
    d = ii(d, a, b, c, k[3], 10, -189490751);
    c = ii(c, d, a, b, k[10], 15, -1051523);
    b = ii(b, c, d, a, k[1], 21, -2054922799);
    a = ii(a, b, c, d, k[8], 6, 1873313359);
    d = ii(d, a, b, c, k[15], 10, -30611744);
    c = ii(c, d, a, b, k[6], 15, -1560198380);
    b = ii(b, c, d, a, k[13], 21, 1309151649);
    a = ii(a, b, c, d, k[4], 6, -145523070);
    d = ii(d, a, b, c, k[11], 10, -1120210379);
    c = ii(c, d, a, b, k[2], 15, 718787280);
    b = ii(b, c, d, a, k[9], 21, -343485551);
    x[0] = add32(a, x[0]);
    x[1] = add32(b, x[1]);
    x[2] = add32(c, x[2]);
    x[3] = add32(d, x[3]);
  }
  function cmn(q: any, a: any, b: any, x: any, s: any, t: any) {
    a = add32(a, add32(add32(q, x), t));
    return add32((a << s) | (a >>> (32 - s)), b);
  }
  function ff(a: any, b: any, c: any, d: any, x: any, s: any, t: any) {
    return cmn((b & c) | (~b & d), a, b, x, s, t);
  }
  function gg(a: any, b: any, c: any, d: any, x: any, s: any, t: any) {
    return cmn((b & d) | (c & ~d), a, b, x, s, t);
  }
  function hh(a: any, b: any, c: any, d: any, x: any, s: any, t: any) {
    return cmn(b ^ c ^ d, a, b, x, s, t);
  }
  function ii(a: any, b: any, c: any, d: any, x: any, s: any, t: any) {
    return cmn(c ^ (b | ~d), a, b, x, s, t);
  }
  function md51(s: any) {
    var txt = "",
      n = s.length,
      i,
      j,
      k;
    var words: any = [];
    for (i = 0; i < 64; i += 4) {
      words[i >> 2] =
        (s.charCodeAt(i) || 0) +
        ((s.charCodeAt(i + 1) || 0) << 8) +
        ((s.charCodeAt(i + 2) || 0) << 16) +
        ((s.charCodeAt(i + 3) || 0) << 24);
    }
    var x = [1732584193, -271733879, -1732584194, 271733878];
    for (i = 0; i < n - 64; i += 64) {
      for (j = 0; j < 64; j += 4) {
        words[j >> 2] =
          (s.charCodeAt(i + j) || 0) +
          ((s.charCodeAt(i + j + 1) || 0) << 8) +
          ((s.charCodeAt(i + j + 2) || 0) << 16) +
          ((s.charCodeAt(i + j + 3) || 0) << 24);
      }
      md5cycle(x, words);
    }
    s = s.substring(i);
    var tail = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (j = 0; j < s.length; j++)
      tail[j >> 2] |= s.charCodeAt(j) << (j % 4 << 3);
    tail[j >> 2] |= 0x80 << (j % 4 << 3);
    if (j > 55) {
      md5cycle(x, tail);
      for (j = 0; j < 16; j++) tail[j] = 0;
    }
    tail[14] = n * 8;
    md5cycle(x, tail);
    return hex(x[0]) + hex(x[1]) + hex(x[2]) + hex(x[3]);
  }
  function hex(n: any) {
    var s = "",
      j;
    for (j = 0; j < 4; j++)
      s +=
        hex_chr.charAt((n >> (j * 8 + 4)) & 0x0f) +
        hex_chr.charAt((n >> (j * 8)) & 0x0f);
    return s;
  }
  var hex_chr = "0123456789abcdef";
  function add32(a: any, b: any) {
    return (a + b) & 0xffffffff;
  }
  return md51(string);
};

const feedbackUrl = computed(() => {
  const baseUrl = import.meta.env.VITE_FEEDBACK_URL;
  const productKey = import.meta.env.VITE_FEEDBACK_KEY;
  if (!baseUrl) return "#";

  const user = userStore.current;
  if (!user) return baseUrl;

  // Prepare user info for Tuxiaochao "Login State" integration
  const nickname = user.username;
  const openid = user.id.toString();

  // Ensure avatar is an absolute HTTPS URL (Tuxiaochao requirement)
  let avatar = user.avatarUrl || "";
  if (avatar && !avatar.startsWith("http")) {
    const apiBase = import.meta.env.VITE_API_BASE || window.location.origin;
    avatar = new URL(avatar, apiBase).toString();
  }
  // Force HTTPS for Tuxiaochao external access compatibility
  if (avatar.startsWith("http:")) {
    avatar = avatar.replace("http:", "https:");
  }

  try {
    const url = new URL(baseUrl);
    url.searchParams.append("nickname", nickname);
    url.searchParams.append("avatar", avatar);
    url.searchParams.append("openid", openid);

    // If productKey is provided, generate user_signature
    if (productKey) {
      // Signature formula: md5(openid + nickname + avatar + product_key)
      const signStr = openid + nickname + avatar + productKey;
      url.searchParams.append("user_signature", md5(signStr));
    }

    return url.toString();
  } catch (e) {
    return baseUrl;
  }
});

const handleScroll = () => {
  // Show button after scrolling down 400px
  showBackToTop.value = window.scrollY > 400;
};

const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });
};

onMounted(() => {
  window.addEventListener("scroll", handleScroll);
});

onUnmounted(() => {
  window.removeEventListener("scroll", handleScroll);
});
</script>

<style scoped>
/* Ensure the fixed positioning doesn't overlap with important content or 
   adjust it for mobile if necessary */
@media (max-width: 640px) {
  .fixed {
    bottom: 1.5rem;
    right: 1.5rem;
  }
}
</style>
