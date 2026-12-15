export interface CompressedPdfResult {
  uploadFile: File;
  originalSize: number;
  compressedSize: number;
  compressed: boolean;
}

const MIN_IMAGE_STREAM_BYTES = 24 * 1024;
const MAX_IMAGE_DIM = 2400;
const JPEG_QUALITY = 0.9;
const MIN_SAVINGS_RATIO = 0.94;

async function inflateDeflate(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof DecompressionStream === 'undefined') return null;
  try {
    const copy = new Uint8Array(bytes.byteLength);
    copy.set(bytes);
    const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate'));
    const buffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(buffer);
  } catch {
    return null;
  }
}

function isJpegHeader(bytes: Uint8Array): boolean {
  return bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

async function reencodeJpegBytes(
  jpegBytes: Uint8Array,
  preserveDimensions: boolean
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return null;
  try {
    const copy = new Uint8Array(jpegBytes.byteLength);
    copy.set(jpegBytes);
    const bitmap = await createImageBitmap(new Blob([copy], { type: 'image/jpeg' }));
    try {
      const scale = preserveDimensions
        ? 1
        : Math.min(1, MAX_IMAGE_DIM / Math.max(bitmap.width, bitmap.height));
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(bitmap, 0, 0, width, height);

      const blob = await new Promise<Blob | null>(resolve =>
        canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
      );
      if (!blob || blob.type !== 'image/jpeg') return null;
      return {
        bytes: new Uint8Array(await blob.arrayBuffer()),
        width,
        height
      };
    } finally {
      bitmap.close();
    }
  } catch {
    return null;
  }
}

/**
 * Compresses embedded JPEG images and object streams in a PDF while keeping
 * selectable text, fonts, and vector graphics untouched. Falls back cleanly to
 * the original file if compression cannot reduce the byte size.
 */
export async function compressPdfForUpload(file: File): Promise<CompressedPdfResult> {
  const originalSize = file.size;
  const fallback: CompressedPdfResult = {
    uploadFile: file,
    originalSize,
    compressedSize: originalSize,
    compressed: false
  };

  if (typeof window === 'undefined' || originalSize === 0) {
    return fallback;
  }

  try {
    const { PDFArray, PDFDocument, PDFName, PDFNumber, PDFRawStream } = await import('pdf-lib');
    const sourceBytes = new Uint8Array(await file.arrayBuffer());
    const pdfDoc = await PDFDocument.load(sourceBytes, {
      ignoreEncryption: true,
      updateMetadata: false
    });

    if (pdfDoc.isEncrypted) {
      return fallback;
    }

    const canReencodeImages =
      typeof createImageBitmap === 'function' && typeof document !== 'undefined';

    if (canReencodeImages) {
      for (const [ref, obj] of pdfDoc.context.enumerateIndirectObjects()) {
        if (!(obj instanceof PDFRawStream)) continue;
        const dict = obj.dict;
        if (dict.lookup(PDFName.of('Subtype')) !== PDFName.of('Image')) continue;
        if (dict.lookup(PDFName.of('ImageMask')) || dict.lookup(PDFName.of('Mask'))) continue;
        if (obj.contents.length < MIN_IMAGE_STREAM_BYTES) continue;

        // Check filter type: /DCTDecode or [/FlateDecode /DCTDecode]
        const filterObj = dict.lookup(PDFName.of('Filter'));
        let needsInflate = false;
        let isDct = false;
        if (filterObj === PDFName.of('DCTDecode')) {
          isDct = true;
        } else if (filterObj instanceof PDFArray && filterObj.size() === 2) {
          if (
            filterObj.get(0) === PDFName.of('FlateDecode') &&
            filterObj.get(1) === PDFName.of('DCTDecode')
          ) {
            isDct = true;
            needsInflate = true;
          }
        }
        if (!isDct) continue;

        // Only re-encode RGB / Grayscale colorspaces; skip CMYK or Indexed
        const csObj = dict.lookup(PDFName.of('ColorSpace'));
        let safeColorSpace =
          csObj === PDFName.of('DeviceRGB') || csObj === PDFName.of('DeviceGray');
        if (!safeColorSpace && csObj instanceof PDFArray && csObj.get(0) === PDFName.of('ICCBased')) {
          const iccStream = pdfDoc.context.lookup(csObj.get(1));
          if (iccStream instanceof PDFRawStream) {
            const nVal = iccStream.dict.lookup(PDFName.of('N'));
            if (nVal instanceof PDFNumber && (nVal.asNumber() === 3 || nVal.asNumber() === 1)) {
              safeColorSpace = true;
            }
          }
        }
        if (!safeColorSpace) continue;

        const rawJpeg = needsInflate ? await inflateDeflate(obj.contents) : obj.contents;
        if (!rawJpeg || !isJpegHeader(rawJpeg)) continue;

        const hasSMask = Boolean(dict.lookup(PDFName.of('SMask')));
        const reencoded = await reencodeJpegBytes(rawJpeg, hasSMask);
        if (!reencoded || reencoded.bytes.length >= obj.contents.length * MIN_SAVINGS_RATIO) continue;

        const nextDict = dict.clone(pdfDoc.context);
        nextDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
        nextDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
        nextDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
        nextDict.set(PDFName.of('Width'), PDFNumber.of(reencoded.width));
        nextDict.set(PDFName.of('Height'), PDFNumber.of(reencoded.height));
        nextDict.delete(PDFName.of('DecodeParms'));
        nextDict.delete(PDFName.of('Decode'));

        pdfDoc.context.assign(ref, PDFRawStream.of(nextDict, reencoded.bytes));
      }
    }

    const compressedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
      updateFieldAppearances: false
    });

    if (compressedBytes.byteLength >= originalSize) {
      return fallback;
    }

    const copy = new Uint8Array(compressedBytes.byteLength);
    copy.set(compressedBytes);
    const uploadFile = new File([copy], file.name, { type: 'application/pdf' });
    return {
      uploadFile,
      originalSize,
      compressedSize: uploadFile.size,
      compressed: true
    };
  } catch {
    return fallback;
  }
}

