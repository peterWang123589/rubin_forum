import http from "./http";

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export function listCategories() {
  return http.get<Category[]>("/categories").then((r) => r.data);
}
