import { ConversionCategory, DetectedFormatInfo } from './conversion-types';
import * as fflate from 'fflate';

const info = (
  formatId: string,
  name: string,
  extension: string,
  mime: string,
  category: ConversionCategory,
  isTextBased: boolean,
  confidence: DetectedFormatInfo['confidence']
): DetectedFormatInfo => ({ formatId, name, extension, mime, category, isTextBased, confidence });

const UTF8_DECODER = new TextDecoder('utf-8', { fatal: false });

/**
 * Universal Format Detector
 * Combines magic-byte signatures, container inspection, and text syntax validation.
 */
export async function detectFileFormat(
  buffer: ArrayBuffer,
  filenameHint: string = ''
): Promise<DetectedFormatInfo | null> {
  const bytes = new Uint8Array(buffer, 0, Math.min(4096, buffer.byteLength));
  const lowerHint = filenameHint.toLowerCase();
  const ext = lowerHint.split('.').pop() || '';

  // 1. Binary Magic-Byte Detection
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return info('jpeg', 'JPEG Image', 'jpg', 'image/jpeg', 'image', false, 'magic_bytes');
  }
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) {
    return info('png', 'PNG Image', 'png', 'image/png', 'image', false, 'magic_bytes');
  }
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return info('webp', 'WebP Image', 'webp', 'image/webp', 'image', false, 'magic_bytes');
  }
  if (bytes.length >= 4 && bytes[0] === 0x00 && bytes[1] === 0x00 && bytes[2] === 0x01 && bytes[3] === 0x00) {
    return info('ico', 'Windows Icon', 'ico', 'image/x-icon', 'vector', false, 'magic_bytes');
  }
  if (bytes.length >= 5 && bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) {
    return info('pdf', 'PDF Document', 'pdf', 'application/pdf', 'pdf', false, 'magic_bytes');
  }
  if (bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b) {
    return ext === 'tgz' || lowerHint.endsWith('.tar.gz')
      ? info('tar.gz', 'TAR GZ Compressed Archive', 'tar.gz', 'application/gzip', 'archive', false, 'magic_bytes')
      : info('gzip', 'GZIP Compressed File', 'gz', 'application/gzip', 'archive', false, 'magic_bytes');
  }
  if (bytes.length >= 262 && bytes[257] === 0x75 && bytes[258] === 0x73 && bytes[259] === 0x74 && bytes[260] === 0x61 && bytes[261] === 0x72) {
    return info('tar', 'TAR Tape Archive', 'tar', 'application/x-tar', 'archive', false, 'magic_bytes');
  }

  // ZIP-Based Container: 50 4B 03 04
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    try {
      const decompressed = fflate.unzipSync(new Uint8Array(buffer), {
        filter: (file) =>
          file.name === 'mimetype' ||
          file.name === 'META-INF/container.xml' ||
          file.name.startsWith('xl/') ||
          file.name === '[Content_Types].xml',
      });
      const entryNames = Object.keys(decompressed);
      if (entryNames.includes('META-INF/container.xml') || (decompressed['mimetype'] && UTF8_DECODER.decode(decompressed['mimetype']).trim() === 'application/epub+zip')) {
        return info('epub', 'EPUB Electronic Publication', 'epub', 'application/epub+zip', 'ebook', false, 'magic_bytes');
      }
      if (entryNames.some((n) => n.startsWith('xl/')) || (entryNames.includes('[Content_Types].xml') && ext === 'xlsx')) {
        return info('xlsx', 'Microsoft Excel Spreadsheet', 'xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'data', false, 'magic_bytes');
      }
      if (ext === 'cbz') {
        return info('cbz', 'Comic Book ZIP Archive', 'cbz', 'application/vnd.comicbook+zip', 'ebook', false, 'magic_bytes');
      }
      return info('zip', 'ZIP Archive', 'zip', 'application/zip', 'archive', false, 'magic_bytes');
    } catch {
      if (ext === 'epub') return info('epub', 'EPUB Electronic Publication', 'epub', 'application/epub+zip', 'ebook', false, 'magic_bytes');
      if (ext === 'xlsx') return info('xlsx', 'Microsoft Excel Spreadsheet', 'xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'data', false, 'magic_bytes');
      return info('zip', 'ZIP Archive', 'zip', 'application/zip', 'archive', false, 'magic_bytes');
    }
  }

  // 2. Text-Based Syntax Detection
  try {
    const textSample = UTF8_DECODER.decode(bytes).trim();
    const lowerSample = textSample.toLowerCase();

    if (textSample.includes('<svg') && (textSample.startsWith('<?xml') || textSample.startsWith('<svg') || textSample.includes('xmlns="http://www.w3.org/2000/svg"'))) {
      return info('svg', 'Scalable Vector Graphics', 'svg', 'image/svg+xml', 'vector', true, 'syntax_valid');
    }
    if (lowerSample.includes('<!doctype html') || lowerSample.includes('<html') || (textSample.includes('<body') && ext === 'html')) {
      return info('html', 'HTML Document', 'html', 'text/html', 'ebook', true, 'syntax_valid');
    }
    if (textSample.startsWith('<?xml') || (textSample.startsWith('<') && textSample.endsWith('>') && ext === 'xml')) {
      return info('xml', 'XML Document', 'xml', 'application/xml', 'data', true, 'syntax_valid');
    }
    if ((textSample.startsWith('{') && textSample.endsWith('}')) || (textSample.startsWith('[') && textSample.endsWith(']'))) {
      try {
        JSON.parse(textSample);
        return info('json', 'JSON Data', 'json', 'application/json', 'data', true, 'syntax_valid');
      } catch {}
    }
    if (ext === 'jsonl' || ext === 'ndjson') {
      const lines = textSample.split('\n').filter((l) => l.trim().length > 0);
      if (lines.length > 0 && lines.slice(0, 5).every((l) => { try { JSON.parse(l); return true; } catch { return false; } })) {
        return info('jsonl', 'JSON Lines (NDJSON)', 'jsonl', 'application/x-ndjson', 'data', true, 'syntax_valid');
      }
    }
    if (ext === 'yaml' || ext === 'yml') {
      return info('yaml', 'YAML Data', 'yaml', 'application/x-yaml', 'data', true, 'syntax_valid');
    }
    if (ext === 'tsv' || (textSample.includes('\t') && textSample.includes('\n'))) {
      return info('tsv', 'Tab-Separated Values', 'tsv', 'text/tab-separated-values', 'data', true, 'syntax_valid');
    }
    if (ext === 'csv' || (textSample.includes(',') && textSample.includes('\n'))) {
      return info('csv', 'Comma-Separated Values', 'csv', 'text/csv', 'data', true, 'syntax_valid');
    }
    if (ext === 'txt' || ext === 'text') {
      return info('txt', 'Plain Text', 'txt', 'text/plain', 'data', true, 'syntax_valid');
    }
  } catch {}

  if (ext === 'tar') {
    return info('tar', 'TAR Tape Archive', 'tar', 'application/x-tar', 'archive', false, 'extension_fallback');
  }

  return null;
}
