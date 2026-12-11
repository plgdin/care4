import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { listJsonBlobs, readJson, writeJson, deleteBlobs } from './blob';

export const INQUIRY_PREFIX = 'cms/inquiries/';
export type InquiryStatus = 'new' | 'read' | 'archived';

export const inquirySchema = z
  .object({
    type: z.enum(['quote', 'contact']).default('contact'),
    name: z.string().trim().min(1).max(160),
    company: z.string().trim().max(240).optional().default(''),
    email: z.string().trim().max(240).optional().default(''),
    phone: z.string().trim().max(60).optional().default(''),
    industry: z.string().trim().max(160).optional().default(''),
    location: z.string().trim().max(240).optional().default(''),
    message: z.string().trim().max(5000).optional().default(''),
    items: z
      .array(
        z.object({
          id: z.string().trim().max(160).optional().default(''),
          name: z.string().trim().min(1).max(240),
          quantity: z.union([z.string(), z.number()]).optional().default(''),
          notes: z.string().trim().max(500).optional().default('')
        })
      )
      .max(100)
      .optional()
      .default([]),
    page: z.string().trim().max(500).optional().default(''),
    // Honeypot — bots fill this, humans never see it.
    website: z.string().max(0).optional().default(''),
    startedAt: z.number().optional()
  })
  .refine(value => value.email || value.phone, {
    message: 'An email address or phone number is required',
    path: ['email']
  });

export type InquiryInput = z.infer<typeof inquirySchema>;

export interface InquiryRecord extends InquiryInput {
  id: string;
  createdAt: string;
  status: InquiryStatus;
  userAgent: string;
}

export async function createInquiry(input: InquiryInput, userAgent: string) {
  if (typeof input.startedAt === 'number' && Date.now() - input.startedAt < 1200) {
    return { ok: false as const, message: 'Submission was too fast. Please try again.' };
  }

  const createdAt = new Date().toISOString();
  const id = randomUUID();
  const record: InquiryRecord = {
    ...input,
    website: '',
    id,
    createdAt,
    status: 'new',
    userAgent: userAgent.slice(0, 500)
  };

  const pathname = `${INQUIRY_PREFIX}${createdAt.replace(/[:.]/g, '-')}-${id}.json`;
  await writeJson('cms', pathname, record, { cacheMaxAge: 60 });
  return { ok: true as const, id, pathname };
}

export async function listInquiries() {
  const rows = await listJsonBlobs<InquiryRecord>('cms', INQUIRY_PREFIX);
  return rows
    .map(row => ({ ...row.data, pathname: row.pathname }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function isInquiryPath(pathname: string) {
  return (
    pathname.startsWith(INQUIRY_PREFIX) &&
    pathname.endsWith('.json') &&
    !pathname.includes('..') &&
    pathname.length < 300
  );
}

export async function updateInquiryStatus(pathname: string, status: InquiryStatus) {
  if (!isInquiryPath(pathname)) {
    return { ok: false as const, message: 'Invalid inquiry id' };
  }

  const existing = await readJson<InquiryRecord>('cms', pathname);
  if (!existing) return { ok: false as const, message: 'Inquiry not found' };

  const result = await writeJson(
    'cms',
    pathname,
    { ...existing.data, status },
    { ifMatch: existing.etag, cacheMaxAge: 60 }
  );

  return { ok: true as const, etag: result.etag };
}

export async function deleteInquiry(pathname: string) {
  if (!isInquiryPath(pathname)) {
    return { ok: false as const, message: 'Invalid inquiry id' };
  }
  await deleteBlobs('cms', pathname);
  return { ok: true as const };
}

function csvEscape(value: unknown) {
  let text = value == null ? '' : String(value);
  // Neutralise spreadsheet formula injection from public form fields.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function inquiriesToCsv(rows: InquiryRecord[]) {
  const header = [
    'Received',
    'Status',
    'Type',
    'Name',
    'Company',
    'Email',
    'Phone',
    'Industry',
    'Location',
    'Items',
    'Message',
    'Page'
  ];

  const lines = rows.map(row =>
    [
      row.createdAt,
      row.status,
      row.type,
      row.name,
      row.company,
      row.email,
      row.phone,
      row.industry,
      row.location,
      row.items.map(item => `${item.name}${item.quantity ? ` x${item.quantity}` : ''}`).join(' | '),
      row.message,
      row.page
    ]
      .map(csvEscape)
      .join(',')
  );

  return [header.map(csvEscape).join(','), ...lines].join('\r\n');
}
