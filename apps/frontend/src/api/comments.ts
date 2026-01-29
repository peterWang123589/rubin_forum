import http from "./http";
import type { Comment } from "@/types/comment";

export interface CreateCommentParams {
  content: string;
  postId: number;
  parentId?: number;
  replyToUserId?: number;
}

export interface GetCommentsParams {
  postId: number;
  page?: number;
  limit?: number;
}

export interface CommentListResponse {
  items: Comment[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// Fetch comments for a post
export function getComments(params: GetCommentsParams) {
  return http
    .get<CommentListResponse>(`/comments`, { params })
    .then((r) => r.data);
}

// Create a new comment or reply
export function createComment(data: CreateCommentParams) {
  return http.post<Comment>(`/comments`, data).then((r) => r.data);
}

// Like a comment
export function likeComment(id: number) {
  return http
    .post<{ success: boolean }>(`/comments/${id}/like`)
    .then((r) => r.data);
}

// Fetch replies for a comment
export function getReplies(id: number, page: number = 1, limit: number = 10) {
  return http
    .get<CommentListResponse>(`/comments/${id}/replies`, {
      params: { page, limit },
    })
    .then((r) => r.data);
}

export function deleteComment(id: number) {
  return http.post(`/comments/${id}/delete`).then((r) => r.data);
}

export function pinComment(id: number) {
  return http.post(`/comments/${id}/pin`).then((r) => r.data);
}
