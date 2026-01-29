import http from './http';
import type { User } from '@rubin-types/core';

export interface UpdateProfileDto {
  username?: string;
  bio?: string;
  avatarUrl?: string;
}

export function updateProfile(dto: UpdateProfileDto) {
  return http.patch<User>('/users/me', dto).then((r) => r.data);
}
