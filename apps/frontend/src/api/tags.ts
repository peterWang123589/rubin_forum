import http from "./http";

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export function listTags() {
  return http.get<Tag[]>("/tags").then((r) => r.data);
}

export function createTag(name: string, slug: string) {
  return http.post<Tag>("/tags", { name, slug }).then((r) => r.data);
}
