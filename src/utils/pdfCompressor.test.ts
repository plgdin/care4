// @vitest-environment node
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { describe, expect, it } from 'vitest';
import { compressPdfForUpload } from './pdfCompressor';

describe('compressPdfForUpload', () => {
  it('returns the original file when compression cannot shrink a tiny PDF', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const page = doc.addPage([400, 400]);
    page.drawText('Care4 Catalog Item DN-101', { x: 40, y: 340, size: 14, font });
    const bytes = await doc.save({ useObjectStreams: true });
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const file = new File([copy], 'tiny.pdf', { type: 'application/pdf' });

    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {};
    try {
      const result = await compressPdfForUpload(file);
      expect(result.originalSize).toBe(file.size);
      expect(result.compressedSize).toBeLessThanOrEqual(file.size);
      if (!result.compressed) {
        expect(result.uploadFile).toBe(file);
      }
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    }
  });

  it('compresses uncompressed PDF object structure while preserving readable file metadata', async () => {
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 0; i < 12; i += 1) {
      const page = doc.addPage([400, 400]);
      page.drawText(`Catalogue Item ${i + 1}`, { x: 40, y: 340, size: 14, font });
    }
    const bloatedBytes = await doc.save({ useObjectStreams: false });
    const copy = new Uint8Array(bloatedBytes.byteLength);
    copy.set(bloatedBytes);
    const file = new File([copy], 'catalogue.pdf', { type: 'application/pdf' });

    const prevWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {};
    try {
      const result = await compressPdfForUpload(file);
      expect(result.compressed).toBe(true);
      expect(result.compressedSize).toBeLessThan(result.originalSize);
      expect(result.uploadFile.name).toBe('catalogue.pdf');
      expect(result.uploadFile.type).toBe('application/pdf');
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = prevWindow;
      }
    }
  });
});

