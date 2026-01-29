module.exports = {
  apps: [
    {
      name: "rubin-api",
      script: "dist/main.js",
      exec_mode: "fork", // NestJS 推荐 fork
      instances: 1, // 单实例（有 Nginx）
      env: {
        NODE_ENV: "production",
      },
    },
  ],
};
