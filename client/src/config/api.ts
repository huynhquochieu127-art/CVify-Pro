// client/src/config/api.ts
// Trung tâm cấu hình địa chỉ API Backend cho cả môi trường dev (local) và production (Render).
const rawBase = (import.meta.env.VITE_API_URL as string | undefined)?.trim();

export const API_BASE_URL = (rawBase || 'http://localhost:5000').replace(/\/+$/, '');

export function apiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalized}`;
}
