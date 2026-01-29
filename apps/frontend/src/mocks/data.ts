import type { Comment, DMConversation, DMMessage, Thread, User } from "@rubin-types/core";

export const users: User[] = [
  { id: 1, username: "青蛙君", avatarUrl: "", title: "站长" },
  { id: 2, username: "山田", avatarUrl: "", title: "版主" },
  { id: 3, username: "Aurora", avatarUrl: "" },
  { id: 4, username: "Luna", avatarUrl: "" },
];

export const threads: Thread[] = [
  {
    id: 101,
    title: "哪一部冷知识打动过你？",
    category: "艺术",
    summary: "分享让你印象深刻的小众知识，欢迎附图~",
    content: "正文占位，后续可替换为富文本内容。",
    tags: ["趣味", "冷知识"],
    author: users[1],
    createdAt: "今天 09:13",
    stats: { likes: 20, comments: 12, views: 233 },
  },
  {
    id: 102,
    title: "剪纸能否做成科幻题材？",
    category: "艺术",
    summary: "想做一组星舰主题的剪纸作品，求灵感。",
    content: "详细描述占位。",
    tags: ["手工", "剪纸"],
    author: users[2],
    createdAt: "今天 10:21",
    stats: { likes: 12, comments: 8, views: 120 },
  },
  {
    id: 103,
    title: "为什么静电有时很吓人？",
    category: "技术",
    summary: "冬天开门把手被电到，怎么避免？",
    content: "正文占位。",
    tags: ["物理", "生活"],
    author: users[0],
    createdAt: "昨天",
    stats: { likes: 8, comments: 5, views: 88 },
  },
];

export const comments: Comment[] = [
  {
    id: 1001,
    threadId: 101,
    author: users[3],
    content: "可以参考民俗纹样与星空元素融合！",
    createdAt: "1 小时前",
    likes: 3,
    replies: [
      {
        id: 1002,
        threadId: 101,
        parentId: 1001,
        author: users[1],
        content: "好主意，准备试试看~",
        createdAt: "50 分钟前",
        likes: 1,
      },
    ],
  },
  {
    id: 1003,
    threadId: 101,
    author: users[0],
    content: "科幻题材剪纸可以用几何分层做立体感。",
    createdAt: "20 分钟前",
  },
];

export const conversations: DMConversation[] = [
  {
    id: 1,
    participants: [users[0], users[2]],
    lastMessage: {
      id: 500,
      conversationId: 1,
      sender: users[2],
      content: "今晚有空一起讨论吗？",
      createdAt: "昨天",
    },
    unreadCount: 2,
  },
  {
    id: 2,
    participants: [users[0], users[3]],
    lastMessage: {
      id: 501,
      conversationId: 2,
      sender: users[0],
      content: "收到你的素材啦",
      createdAt: "刚刚",
    },
  },
];

export const dmMessages: DMMessage[] = [
  {
    id: 700,
    conversationId: 1,
    sender: users[2],
    content: "今天把草图发你。",
    createdAt: "09:10",
  },
  {
    id: 701,
    conversationId: 1,
    sender: users[0],
    content: "好耶！",
    createdAt: "09:12",
  },
  {
    id: 702,
    conversationId: 1,
    sender: users[2],
    content: "先看一下配色方案。",
    createdAt: "09:15",
  },
];
