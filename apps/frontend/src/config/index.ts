// 环境配置
// 开发环境: http://localhost:3000
// 生产环境: /api（通过 Nginx 代理转发到后端）

const isDev = import.meta.env.DEV;

export const config = {
  // API 和 WebSocket 请求地址
  // 开发环境: http://localhost:3000（直连后端）
  // 生产环境: /api（Nginx 代理，会去掉 /api 前缀转发到后端）
  // 注意：Socket.IO 会自动根据页面协议（HTTP/HTTPS）选择 WS/WSS
  apiBase:
    import.meta.env.VITE_API_BASE || (isDev ? "http://localhost:3000" : "/api"),

  // WebSocket: 开发环境直连，生产环境使用根路径
  wsBase: isDev ? "http://localhost:3000" : "",

  // Socket.IO 路径 (默认为 /socket.io)
  // 如果 Nginx 配置了 location /ws/，则这里填 /ws
  socketPath: import.meta.env.VITE_SOCKET_PATH || "/socket.io",
};
