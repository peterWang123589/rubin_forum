import http from "./http";

export interface UploadResult {
  url: string;
  name: string;
  size?: number;
  type?: string;
}

export function uploadFile(file: File) {
  const form = new FormData();
  form.append("file", file);
  return http.post<UploadResult>("/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);
}
