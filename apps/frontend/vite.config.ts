import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import path from "node:path";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@rubin-types/core": path.resolve(
        __dirname,
        "../../packages/types/src/index.ts"
      ),
      "@rubin-ui/core": path.resolve(
        __dirname,
        "../../packages/ui/src/index.ts"
      ),
      "@rubin-utils/core": path.resolve(
        __dirname,
        "../../packages/utils/src/index.ts"
      ),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    // 生成 sourcemap 文件，但不在 js 文件中引用
    // 只有手动加载 map 文件才能看到源码
    sourcemap: "hidden",
  },
});
