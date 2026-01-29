export interface CommentUser {
  id: number;
  username: string;
  avatarUrl?: string;
  level?: number;
  isUploader?: boolean;
  bio?: string;
  tags?: string[];
  followerCount?: number;
  followingCount?: number;
}

export interface Comment {
  id: number;
  postId: number;
  content: string;
  createdAt: string;
  likeCount: number;
  dislikeCount: number;
  isLiked?: boolean; // Frontend state

  // Relations
  author: CommentUser;
  replyToUser?: CommentUser;

  // Threading
  parentId: number | null;
  rootId?: number | null; // For flattened structure
  isTop?: boolean; // For pinned comments
  pinnedAt?: string; // For sorting pinned comments
  replies?: Comment[]; // Nested replies
  replyCount?: number; // Total replies count (optional logic)
}

export interface CommentPage {
  items: Comment[];
  total: number;
  totalAll?: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}
