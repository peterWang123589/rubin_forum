import http from "./http";

export function checkIsFollowing(targetId: number) {
  return http
    .get<{
      isFollowing: boolean;
      followerCount: number;
      followingCount: number;
    }>(`/users/${targetId}/is-following`)
    .then((r) => r.data);
}

export function followUser(targetId: number) {
  return http.post(`/users/${targetId}/follow`);
}

export function unfollowUser(targetId: number) {
  return http.delete(`/users/${targetId}/follow`);
}
