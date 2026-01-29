export type ID = string | number;

export interface User {
  id: ID;
  username: string;
  nickname?: string;
  avatarUrl?: string;
  title?: string;
  level?: number;
  isOnline?: boolean;
  followerCount?: number;
  followingCount?: number;
}

export interface ReactionCounts {
  likes?: number;
  comments?: number;
  views?: number;
  bookmarks?: number;
  shares?: number;
  upvotes?: number;
  downvotes?: number;
}

export interface Thread {
  id: ID;
  title: string;
  category: string;
  summary?: string;
  content: string;
  tags?: string[];
  author: User;
  createdAt: string;
  updatedAt?: string;
  stats?: ReactionCounts;
  coverImage?: string;
  featured?: boolean;
  pinned?: boolean;
}

export interface Post extends Thread {}

export interface Comment {
  id: ID;
  threadId: ID;
  parentId?: ID;
  author: User;
  content: string;
  createdAt: string;
  likes?: number;
  replies?: Comment[];
}

export interface Attachment {
  id: ID;
  type: "image" | "video" | "file" | "link" | "audio";
  url: string;
  name?: string;
  size?: number;
}

export interface DMMessage {
  id: ID;
  conversationId: ID;
  sender: User;
  content: string;
  createdAt: string;
  status?: "sent" | "delivered" | "read";
}

export interface DMConversation {
  id: ID;
  participants: User[];
  lastMessage?: DMMessage;
  unreadCount?: number;
}

export interface HotRegion {
  id: ID;
  title: string;
  description: string;
  author: User;
  stats?: ReactionCounts;
}

export type ThemeAccent = "green" | "teal" | "mint";

export interface PaginationQuery {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
