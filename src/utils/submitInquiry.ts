export interface InquiryPayload {
  type: 'quote' | 'contact';
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  message: string;
  page?: string;
  website?: string;
  startedAt?: number;
}

export interface InquirySubmitResult {
  ok: boolean;
  fieldErrors?: Record<string, string>;
  message?: string;
}

export async function submitInquiry(payload: InquiryPayload): Promise<InquirySubmitResult> {
  try {
    const response = await fetch('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        page:
          payload.page ??
          (typeof window !== 'undefined' ? window.location.pathname + window.location.hash : '')
      })
    });

    if (response.ok) return { ok: true };

    const body = (await response.json().catch(() => null)) as
      | {
          error?: string;
          details?: Array<{ field?: string; message?: string }>;
        }
      | null;

    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(body?.details)) {
      for (const detail of body.details) {
        if (detail.field && detail.message) fieldErrors[detail.field] = detail.message;
      }
    }

    return {
      ok: false,
      fieldErrors,
      message: body?.error ?? 'Could not send the inquiry'
    };
  } catch {
    return { ok: false, message: 'Network error' };
  }
}
