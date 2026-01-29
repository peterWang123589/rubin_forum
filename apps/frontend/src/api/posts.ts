import http from "./http";

export interface Attachment {
  name: string;
  url: string;
  type?: string;
  size?: number;
}

export interface PostPayload {
  title: string;
  content: string;
  rawContent?: string; // Original Markdown content for editing
  format?: "rich" | "markdown";
  categoryId?: number;
  tags?: number[];
  coverUrl?: string;
  attachments?: Attachment[];
}

export interface PostItem extends PostPayload {
  id: number;
  authorId: number;
  author?: { id: number; username: string } | null;
  createdAt: string;
  updatedAt: string;
  tagIds?: number[];
  viewCount?: number;
  likeCount?: number;
  commentCount?: number;
}

export function createPost(payload: PostPayload) {
  return http.post<PostItem>("/posts", payload).then((r) => r.data);
}

export function updatePost(id: number, payload: Partial<PostPayload>) {
  return http.patch<PostItem>(`/posts/${id}`, payload).then((r) => r.data);
}

export function fetchPost(id: number) {
  return http.get<PostItem>(`/posts/${id}`).then((r) => r.data);
}

export function listPosts(params: {
  categoryId?: number;
  tagIds?: number[];
  keyword?: string;
  page?: number;
  pageSize?: number;
}) {
  const query: any = { ...params };
  if (params.tagIds) query.tagIds = params.tagIds.join(",");
  return http
    .get<{ items: PostItem[]; total: number; page: number; pageSize: number }>(
      "/posts",
      { params: query }
    )
    .then((r) => r.data);
}

export function listUserPosts(
  userId: number,
  params: { page?: number; pageSize?: number; sort?: "latest" | "hot" }
) {
  return http
    .get<{ items: PostItem[]; total: number; page: number; pageSize: number }>(
      `/posts/user/${userId}`,
      { params }
    )
    .then((r) => r.data);
}

export function deletePost(id: number) {
  return http.delete<{ success: boolean }>(`/posts/${id}`).then((r) => r.data);
}
