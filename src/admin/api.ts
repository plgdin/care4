import type { ContentData } from '../data/contentTypes';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, {
    credentials: 'same-origin',
    ...init,
    headers
  });

  const data = (await response.json().catch(() => null)) as
    | (T & { error?: string; details?: unknown })
    | null;

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error ?? `Request failed (${response.status})`,
      data?.details
    );
  }

  return (data ?? ({} as T)) as T;
}

export interface MeResponse {
  authenticated: boolean;
  configured: boolean;
  storageConfigured: boolean;
}

export interface MediaBlob {
  pathname: string;
  url: string;
  size: number;
  uploadedAt: string;
}

export interface InquiryRow {
  id: string;
  pathname: string;
  createdAt: string;
  status: 'new' | 'read' | 'archived';
  type: 'quote' | 'contact';
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  location: string;
  message: string;
  items: Array<{ id?: string; name: string; quantity?: string | number; notes?: string }>;
  page: string;
}

export interface PublishState {
  publishedAt?: string;
  deployTriggered?: boolean;
  deployJobId?: string | null;
  message?: string;
}

export interface PublishResult {
  publishedAt: string;
  deployTriggered: boolean;
  deployJobId: string | null;
  message: string;
}

export interface ContentResponse {
  content: ContentData;
  etag: string | null;
  savedAt: string | null;
  source: 'draft' | 'published' | 'seed';
  publishState: PublishState | null;
}

export const api = {
  me: () => request<MeResponse>('/api/auth/me'),
  login: (email: string, password: string) =>
    request<{ ok: true }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  logout: () => request<{ ok: true }>('/api/auth/logout', { method: 'POST' }),
  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: true }>('/api/auth/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    }),

  getContent: () => request<ContentResponse>('/api/content'),
  saveContent: (content: ContentData, ifMatch: string | null) =>
    request<{ ok: true; etag: string; savedAt: string }>('/api/content', {
      method: 'PUT',
      body: JSON.stringify({ content, ifMatch })
    }),
  discardDraft: () => request<{ ok: true }>('/api/content', { method: 'DELETE' }),
  publish: () =>
    request<PublishResult>('/api/publish', {
      method: 'POST'
    }),

  getMedia: () => request<{ blobs: MediaBlob[]; cursor: string | null; hasMore: boolean }>('/api/media'),
  deleteMedia: (url: string, force = false) =>
    request<{ ok: true }>(`/api/media?url=${encodeURIComponent(url)}${force ? '&force=1' : ''}`, {
      method: 'DELETE'
    }),
  uploadMedia: async (file: File) => {
    const response = await fetch(
      `/api/media/upload?filename=${encodeURIComponent(file.name)}`,
      {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': file.type || 'application/octet-stream' },
        body: file
      }
    );
    const data = (await response.json().catch(() => null)) as
      | { url?: string; error?: string }
      | null;
    if (!response.ok || !data?.url) {
      throw new ApiError(response.status, data?.error ?? 'Upload failed');
    }
    return data as { url: string; pathname: string; optimized: boolean; size: number };
  },

  getInquiries: () => request<{ inquiries: InquiryRow[] }>('/api/inquiries'),
  updateInquiry: (pathname: string, status: InquiryRow['status']) =>
    request<{ ok: true }>('/api/inquiries/item', {
      method: 'PATCH',
      body: JSON.stringify({ pathname, status })
    }),
  deleteInquiry: (pathname: string) =>
    request<{ ok: true }>(`/api/inquiries/item?pathname=${encodeURIComponent(pathname)}`, {
      method: 'DELETE'
    }),

  exportInquiriesUrl: '/api/inquiries/export'
};

export interface SiteImageManifest {
  generatedAt: string;
  images: string[];
}

let siteImagesPromise: Promise<SiteImageManifest> | null = null;

export function getSiteImages() {
  if (!siteImagesPromise) {
    siteImagesPromise = fetch('/images/manifest.json')
      .then(response => (response.ok ? response.json() : { generatedAt: '', images: [] }))
      .catch(() => ({ generatedAt: '', images: [] }));
  }
  return siteImagesPromise;
}
