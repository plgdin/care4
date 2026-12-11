import { describe, expect, it } from 'vitest';
import { detectImage, slugifyFilename } from './media';

const png = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0
]);
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const webp = Buffer.from('RIFF0000WEBP', 'ascii');

describe('upload image detection', () => {
  it('detects supported formats', () => {
    expect(detectImage(png)?.contentType).toBe('image/png');
    expect(detectImage(jpeg)?.contentType).toBe('image/jpeg');
    expect(detectImage(webp)?.contentType).toBe('image/webp');
  });

  it('rejects unknown or too-short buffers', () => {
    expect(detectImage(Buffer.from('not an image at all'))).toBeNull();
    expect(detectImage(Buffer.from([0x89]))).toBeNull();
  });

  it('builds safe filenames', () => {
    expect(slugifyFilename('DSC 0123.JPG')).toBe('dsc-0123');
    expect(slugifyFilename('../../etc/passwd')).toBe('etc-passwd');
    expect(slugifyFilename('!!!')).toBe('image');
  });
});
