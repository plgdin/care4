import type { VercelRequest, VercelResponse } from '@vercel/node';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import {
  bodyObject,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../server/lib/http';

export const config = { api: { bodyParser: { sizeLimit: '128kb' } } };

const DEFAULT_INQUIRY_EMAIL = 'carefour2027@gmail.com';
const recentSubmissions = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 6;

const inquiryEmailSchema = z
  .object({
    type: z.enum(['quote', 'contact']).default('contact'),
    name: z.string().trim().min(1, 'Name is required').max(160),
    company: z.string().trim().max(240).optional().default(''),
    email: z.string().trim().max(240).optional().default(''),
    phone: z.string().trim().max(60).optional().default(''),
    industry: z.string().trim().max(160).optional().default(''),
    message: z.string().trim().max(5000).optional().default(''),
    page: z.string().trim().max(500).optional().default(''),
    website: z.string().max(0).optional().default(''),
    startedAt: z.number().optional()
  })
  .refine(value => value.email || value.phone, {
    message: 'An email address or phone number is required',
    path: ['email']
  });

function clientIp(req: VercelRequest) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}

function isThrottled(ip: string) {
  const now = Date.now();
  const recent = (recentSubmissions.get(ip) ?? []).filter(time => now - time < WINDOW_MS);
  if (recent.length >= MAX_SUBMISSIONS) {
    recentSubmissions.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentSubmissions.set(ip, recent);
  return false;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;

  if (isThrottled(clientIp(req))) {
    return fail(res, 429, 'Too many submissions. Please try again later.');
  }

  const body = bodyObject(req);
  if (!body) return fail(res, 400, 'Invalid submission');

  if (typeof body.website === 'string' && body.website.trim() !== '') {
    return sendJson(res, 200, { ok: true });
  }

  const parsed = inquiryEmailSchema.safeParse(body);
  if (!parsed.success) {
    return sendJson(res, 400, {
      error: 'Please check the highlighted fields',
      details: parsed.error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message
      }))
    });
  }

  const data = parsed.data;
  if (typeof data.startedAt === 'number' && Date.now() - data.startedAt < 1200) {
    return fail(res, 400, 'Submission was too fast. Please try again.');
  }

  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const toEmail = process.env.INQUIRY_TO_EMAIL?.trim() || DEFAULT_INQUIRY_EMAIL;

  if (!smtpUser || !smtpPass) {
    return fail(res, 503, 'Email delivery is not configured yet.');
  }

  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const label = data.type === 'quote' ? 'Quote Request' : 'Inquiry';
  const subject = `[Care4 ${label}] ${data.name}${data.company ? ` - ${data.company}` : ''}`;

  const text = [
    `Care4 Associates - ${label}`,
    '',
    `Name: ${data.name}`,
    `Business / Property: ${data.company || '—'}`,
    `Industry: ${data.industry || '—'}`,
    `Email: ${data.email || '—'}`,
    `Phone: ${data.phone || '—'}`,
    `Page: ${data.page || '—'}`,
    '',
    'Message / Requirements:',
    data.message || 'General hospitality inquiry'
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #0f172a; line-height: 1.6;">
      <h2 style="margin: 0 0 12px;">Care4 Associates — ${escapeHtml(label)}</h2>
      <table style="border-collapse: collapse; margin-bottom: 16px;">
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Name</strong></td><td>${escapeHtml(data.name)}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Business</strong></td><td>${escapeHtml(data.company || '—')}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Industry</strong></td><td>${escapeHtml(data.industry || '—')}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Email</strong></td><td>${escapeHtml(data.email || '—')}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Phone</strong></td><td>${escapeHtml(data.phone || '—')}</td></tr>
        <tr><td style="padding: 4px 12px 4px 0; color: #475569;"><strong>Page</strong></td><td>${escapeHtml(data.page || '—')}</td></tr>
      </table>
      <p style="margin: 0 0 4px; color: #475569;"><strong>Message / Requirements</strong></p>
      <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(data.message || 'General hospitality inquiry')}</p>
    </div>
  `.trim();

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass }
    });

    await transporter.sendMail({
      from: `"Care4 Website" <${smtpUser}>`,
      to: toEmail,
      replyTo: data.email || undefined,
      subject,
      text,
      html
    });

    return sendJson(res, 200, { ok: true });
  } catch (error) {
    console.error('Inquiry email send failed', error);
    return fail(res, 500, 'Could not send the inquiry email.');
  }
}
