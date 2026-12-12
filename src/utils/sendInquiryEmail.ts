export interface InquiryEmailPayload {
  type: 'quote' | 'contact';
  name: string;
  company: string;
  email: string;
  phone: string;
  industry: string;
  message: string;
  website: string;
  startedAt: number;
}

export interface SendInquiryEmailResult {
  ok: boolean;
  fieldErrors?: Record<string, string>;
}

export async function sendInquiryEmail(
  payload: InquiryEmailPayload
): Promise<SendInquiryEmailResult> {
  try {
    const response = await fetch('/api/inquiry', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        page: typeof window !== 'undefined' ? window.location.pathname : ''
      })
    });

    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; error?: string; details?: Array<{ field?: string; message?: string }> }
      | null;

    if (response.ok && data?.ok) {
      return { ok: true };
    }

    const fieldErrors: Record<string, string> = {};
    if (Array.isArray(data?.details)) {
      for (const issue of data.details) {
        if (issue.field && issue.message) fieldErrors[issue.field] = issue.message;
      }
    }

    return { ok: false, fieldErrors };
  } catch {
    return { ok: false };
  }
}
