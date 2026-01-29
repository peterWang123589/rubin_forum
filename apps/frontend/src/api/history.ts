import http from "./http";

export interface BrowsingHistoryItem {
  id: number;
  userId: number;
  postId: number;
  viewedAt: string;
  post: {
    id: number;
    title: string;
    content: string;
    coverUrl?: string;
    viewCount?: number;
    likeCount?: number;
    authorId: number;
    createdAt: string;
    comments?: any[];
    // author will be attached via separate logic if missing from join
    author?: {
      id: number;
      username: string;
      avatarUrl?: string;
    };
  };
}

export const recordHistory = (postId: number) => {
  return http.post(`/history/${postId}`);
};

export const getHistory = (keyword?: string) => {
  return http.get<BrowsingHistoryItem[]>("/history", {
    params: { keyword },
  });
};

export const clearHistory = () => {
  return http.delete("/history");
};
