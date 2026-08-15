import { apiUpload, API_BASE_URL } from "./http";

export interface UploadResult {
  url: string;
  originalName: string;
  size: number;
  mimeType: string;
}

const UPLOAD_ORIGIN = new URL(API_BASE_URL).origin;

/** Uploaded files come back as host-relative paths (e.g. "/uploads/x.jpg") — resolve to an absolute URL against the API's origin so it renders from any page. */
export function resolveUploadUrl(url: string) {
  return /^https?:\/\//.test(url) ? url : `${UPLOAD_ORIGIN}${url}`;
}

export const uploadsService = {
  async upload(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    const result = await apiUpload<UploadResult>("/uploads", formData);
    return { ...result, url: resolveUploadUrl(result.url) };
  },
};
