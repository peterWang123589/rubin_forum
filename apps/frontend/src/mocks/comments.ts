import type { Comment, CommentUser } from "@/types/comment";

// Helper to generate dates relative to now
const timeAgo = (minutes: number) => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutes);
  return d.toISOString();
};

const USERS: CommentUser[] = [
  {
    id: "u1",
    name: "吉十兆",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
    level: 6,
    isUploader: true,
  },
  {
    id: "u2",
    name: "挂机发财",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u2",
    level: 5,
  },
  {
    id: "u3",
    name: "软糖跳跳糖",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u3",
    level: 4,
  },
  {
    id: "u4",
    name: "让我偷个懒",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u4",
    level: 5,
  },
  {
    id: "u5",
    name: "望月狼狼",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u5",
    level: 4,
  },
  {
    id: "u6",
    name: "一般杂鱼",
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=u6",
    level: 2,
  },
];

export const MOCK_COMMENTS: Comment[] = [
  {
    id: "c1",
    user: USERS[0],
    content:
      "置顶 你去让那些沉迷godot的醒醒，与其到处找英文译学习资料还不如直接一手中文的引擎 <br> godot上限摆在那，一旦你又想做3D游戏时，要换引擎再学习一遍多痛苦，不如下载GN玩玩，虽然说是C++，但也用得很基础的语法，会这个你还可以换Ue，或其他软件开发工作",
    createdAt: timeAgo(120),
    likes: 254,
    isLiked: true,
    replyCount: 67,
    replies: [
      {
        id: "c1-r1",
        parentId: "c1",
        user: USERS[1],
        content:
          "不建议开源，赶紧注册专利或者软著，赶紧商业化，只有商业化才能继续发展这个引擎",
        createdAt: timeAgo(100),
        likes: 196,
        isLiked: false,
      },
      {
        id: "c1-r2",
        parentId: "c1",
        user: USERS[2],
        content: "国内行业垄断，好东西做出来发行也被剥层皮！",
        createdAt: timeAgo(90),
        likes: 4,
        isLiked: false,
      },
      {
        id: "c1-r3",
        parentId: "c1",
        user: USERS[3],
        replyTo: USERS[1],
        content: "cocos？",
        createdAt: timeAgo(85),
        likes: 0,
        isLiked: false,
      },
      {
        id: "c1-r4",
        parentId: "c1",
        user: USERS[5],
        replyTo: USERS[1],
        content: "开源成功生态自来",
        createdAt: timeAgo(30),
        likes: 2,
        isLiked: false,
      },
    ],
  },
  {
    id: "c2",
    user: USERS[4],
    content:
      "想用，什么时候可以用。godot太难了，而且，这还不支持那也不支持。我想加个视频先去mp4变成ogv，然后糊的要死。后来用序列帧png十几M一下子几百M",
    createdAt: timeAgo(300),
    likes: 12,
    isLiked: false,
    replyCount: 0,
    replies: [],
  },
];
