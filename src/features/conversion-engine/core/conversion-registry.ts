import { ConversionCategory, ConversionDefinition, FileFormat } from './conversion-types';

const fmt = (
  id: string,
  name: string,
  extension: string,
  mime: string,
  category: ConversionCategory,
  isTextBased: boolean,
  description: string
): FileFormat => ({ id, name, extension, mime, category, isTextBased, description });

export const SUPPORTED_FILE_FORMATS: FileFormat[] = [
  fmt('zip', 'ZIP Archive', 'zip', 'application/zip', 'archive', false, 'PKWARE standard compressed archive container.'),
  fmt('tar', 'TAR Tape Archive', 'tar', 'application/x-tar', 'archive', false, 'POSIX standard sequential file archive without compression.'),
  fmt('gzip', 'GZIP Compressed File', 'gz', 'application/gzip', 'archive', false, 'Single-file compression container using DEFLATE algorithm.'),
  fmt('tar.gz', 'TAR.GZ Compressed Archive', 'tar.gz', 'application/gzip', 'archive', false, 'GZIP compressed POSIX TAR archive.'),
  fmt('csv', 'Comma-Separated Values', 'csv', 'text/csv', 'data', true, 'Plain-text RFC 4180 tabular data format separated by commas.'),
  fmt('tsv', 'Tab-Separated Values', 'tsv', 'text/tab-separated-values', 'data', true, 'Tab-delimited plain-text tabular grid data.'),
  fmt('json', 'JavaScript Object Notation', 'json', 'application/json', 'data', true, 'Standard lightweight data interchange format.'),
  fmt('jsonl', 'JSON Lines (NDJSON)', 'jsonl', 'application/x-ndjson', 'data', true, 'Newline-delimited streaming JSON records.'),
  fmt('yaml', 'YAML Data Serialization', 'yaml', 'application/x-yaml', 'data', true, 'Human-friendly data serialization standard.'),
  fmt('xml', 'Extensible Markup Language', 'xml', 'application/xml', 'data', true, 'Hierarchical markup document with element and attribute trees.'),
  fmt('xlsx', 'Microsoft Excel Spreadsheet', 'xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'data', false, 'ECMA-376 OpenXML standard workbook archive.'),
  fmt('txt', 'Plain Text Document', 'txt', 'text/plain', 'data', true, 'Unformatted plain text stream.'),
  fmt('svg', 'Scalable Vector Graphics', 'svg', 'image/svg+xml', 'vector', true, 'W3C XML-based 2D vector graphics format.'),
  fmt('ico', 'Windows Icon', 'ico', 'image/x-icon', 'vector', false, 'Microsoft Windows binary icon resource container.'),
  fmt('epub', 'EPUB Electronic Publication', 'epub', 'application/epub+zip', 'ebook', false, 'W3C Recommendation 3.3 reflowable digital book container.'),
  fmt('html', 'HTML Document', 'html', 'text/html', 'ebook', true, 'HyperText Markup Language web document.'),
  fmt('cbz', 'Comic Book ZIP Archive', 'cbz', 'application/vnd.comicbook+zip', 'ebook', false, 'Sequential comic book page image archive.'),
  fmt('jpeg', 'JPEG Image', 'jpg', 'image/jpeg', 'image', false, 'Standard lossy photographic image format.'),
  fmt('png', 'PNG Image', 'png', 'image/png', 'image', false, 'Lossless raster image format with full alpha channel.'),
  fmt('webp', 'WebP Image', 'webp', 'image/webp', 'image', false, 'Modern high-efficiency image codec.'),
  fmt('pdf', 'PDF Document', 'pdf', 'application/pdf', 'pdf', false, 'Portable Document Format.'),
];

const FORMAT_MAP = new Map<string, FileFormat>();
for (const f of SUPPORTED_FILE_FORMATS) {
  FORMAT_MAP.set(f.id, f);
  if (!FORMAT_MAP.has(f.extension)) FORMAT_MAP.set(f.extension, f);
}

const MB = 1024 * 1024;
type ConvSpec = [
  inputFormat: string,
  outputFormat: string,
  category: ConversionCategory,
  engineId: string,
  fidelity: ConversionDefinition['fidelity'],
  preservesMetadata: boolean | 'partial',
  maxMb: number,
  lossinessExplanation: string,
  limitations?: string[]
];

const CONV_SPECS: ConvSpec[] = [
  // 1. Archive
  ['zip', 'tar', 'archive', 'archive-adapter', 'lossless', 'partial', 50, 'File content is preserved losslessly. Archive container is repacked from ZIP to POSIX ustar TAR format.', ['Zip compression is removed; output uncompressed TAR file size is larger.']],
  ['tar', 'zip', 'archive', 'archive-adapter', 'lossless', 'partial', 50, 'Lossless repackaging. Files are compressed using DEFLATE into a standard ZIP package.', ['POSIX Unix permissions (UID/GID) may not be preserved in basic ZIP entries.']],
  ['tar.gz', 'tar', 'archive', 'archive-adapter', 'lossless', true, 50, 'Decompresses GZIP wrapper, yielding the raw uncompressed TAR stream.', ['Uncompressed output size will be larger than compressed tar.gz.']],
  ['tar.gz', 'zip', 'archive', 'archive-adapter', 'lossless', 'partial', 50, 'Decompresses GZIP, untars entries, and packs files into a universally accessible ZIP archive.', ['Extracted files are repacked with standard ZIP compression.']],
  ['tar', 'tar.gz', 'archive', 'archive-adapter', 'lossless', true, 50, 'Applies GZIP compression to standard TAR archive stream.'],

  // 2. Data & Spreadsheets
  ['csv', 'json', 'data', 'data-adapter', 'structural', false, 25, 'Converts tabular rows into an array of structured JSON objects based on header keys.', ['Numeric and boolean strings are auto-cast; leading zeroes in strings like "0123" are preserved.']],
  ['json', 'csv', 'data', 'data-adapter', 'structural', false, 25, 'Flattens JSON objects into RFC 4180 comma-separated tabular records.', ['Nested objects are flattened or JSON-stringified; formula injection defenses prepend apostrophes to unsafe strings.']],
  ['csv', 'tsv', 'data', 'data-adapter', 'lossless', false, 25, 'Transcodes delimiters from commas to tabs with proper quote escaping.'],
  ['tsv', 'csv', 'data', 'data-adapter', 'lossless', false, 25, 'Transcodes delimiters from tabs to RFC 4180 commas.'],
  ['csv', 'xlsx', 'data', 'data-adapter', 'lossless', false, 25, 'Compiles plain CSV data rows into an authentic OpenXML (.xlsx) Excel workbook.', ['Values are written as plain cell strings and numbers; formulas are not evaluated.']],
  ['xlsx', 'csv', 'data', 'data-adapter', 'lossy', false, 25, 'Extracts displayed cell text and numbers to plain comma-separated values.', ['Extracts active worksheet only; cell formulas, macros, charts, and colors are omitted.']],
  ['json', 'yaml', 'data', 'data-adapter', 'lossless', true, 25, 'Re-serializes JSON objects into structured YAML with 2-space indentation.'],
  ['yaml', 'json', 'data', 'data-adapter', 'lossless', true, 25, 'Parses YAML and formats into standard JSON.', ['Custom YAML type tags are parsed into plain objects/strings.']],
  ['json', 'xml', 'data', 'data-adapter', 'structural', false, 25, 'Wraps JSON objects into hierarchical XML element tags.', ['JSON arrays map to repeated <item> elements.']],
  ['xml', 'json', 'data', 'data-adapter', 'structural', false, 25, 'Parses XML nodes into nested JavaScript objects with XXE security defense.', ['XML attributes are prefixed with "@"; mixed-content markup is converted to text strings.']],
  ['json', 'jsonl', 'data', 'data-adapter', 'lossless', true, 25, 'Splits array of JSON items into newline-delimited JSON records.'],
  ['jsonl', 'json', 'data', 'data-adapter', 'lossless', true, 25, 'Collects stream of line-delimited JSON objects into a single JSON array.'],
  ['xlsx', 'json', 'data', 'data-adapter', 'structural', false, 25, 'Converts OpenXML spreadsheet rows to structured JSON objects.', ['Parses first worksheet rows into JSON array of objects using header row.']],
  ['json', 'xlsx', 'data', 'data-adapter', 'structural', false, 25, 'Encapsulates array of JSON objects into an OpenXML Excel worksheet.'],

  // 3. Vector Graphics
  ['svg', 'png', 'vector', 'vector-adapter', 'lossless', false, 20, 'Renders scalable vector paths onto canvas and exports with lossless PNG alpha transparency.', ['Vector paths are rasterized at native viewBox resolution. Scripts and external links are sanitized.']],
  ['svg', 'jpeg', 'vector', 'vector-adapter', 'lossy', false, 20, 'Rasterizes SVG and encodes as lossy JPEG with solid white background fill.', ['Vector paths rasterized; transparency flattened to solid white background; DCT lossy compression applied.']],
  ['svg', 'webp', 'vector', 'vector-adapter', 'lossy', false, 20, 'Rasterizes SVG into high-compression WebP raster.', ['Vector paths rasterized to pixels.']],
  ['svg', 'ico', 'vector', 'vector-adapter', 'lossless', false, 20, 'Generates standard binary Windows Icon file (.ico) containing PNG icon layers.', ['Generates multi-resolution bundle (16, 32, 48, 64, 128, 256 px).']],
  ['png', 'ico', 'vector', 'vector-adapter', 'lossless', false, 20, 'Packages PNG image into authentic Microsoft ICO binary structure.', ['Scales image across standard icon sizes (16, 32, 48, 64, 128, 256 px).']],
  ['jpeg', 'ico', 'vector', 'vector-adapter', 'lossy', false, 20, 'Encodes JPEG into Microsoft ICO resource container.', ['Lacks alpha transparency.']],
  ['svg', 'pdf', 'vector', 'vector-adapter', 'lossless', false, 20, 'Rasterizes SVG onto high-res canvas and embeds into PDF page via pdf-lib.', ['Raster image embedded in PDF wrapper; not vector-searchable.']],

  // 4. eBooks
  ['txt', 'epub', 'ebook', 'ebook-adapter', 'structural', true, 20, 'Packages plain text into a valid W3C EPUB 3.3 reflowable digital publication.', ['Paragraphs are structured into reflowable XHTML chapters with default typography.']],
  ['html', 'epub', 'ebook', 'ebook-adapter', 'structural', true, 20, 'Sanitizes HTML document and compiles into EPUB 3.3 publication container.', ['Scripts and remote links are sanitized; content is converted to XHTML5.']],
  ['epub', 'txt', 'ebook', 'ebook-adapter', 'lossy', false, 50, 'Reads package spine in linear reading order and strips markup to clean text.', ['Extracts sequential text; drops images, stylesheets, and complex formatting. DRM files rejected.']],
  ['cbz', 'pdf', 'ebook', 'ebook-adapter', 'lossless', false, 50, 'Unpacks comic book image pages and arranges them into full-page PDF documents.', ['Image pages are embedded sequentially into PDF at exact pixel dimensions.']],

  // 5. Image & PDF
  ['jpeg', 'png', 'image', 'image-pdf-adapter', 'lossless', false, 50, 'Decompresses JPEG raster into lossless PNG.', ['Does not recover high-frequency detail lost during initial JPEG compression.']],
  ['png', 'jpeg', 'image', 'image-pdf-adapter', 'lossy', false, 50, 'Encodes PNG raster to lossy JPEG DCT with white background fill.', ['Alpha channel flattened to solid white background.']],
  ['jpeg', 'webp', 'image', 'image-pdf-adapter', 'lossy', false, 50, 'Transcodes JPEG to WebP predictive coding.'],
  ['png', 'webp', 'image', 'image-pdf-adapter', 'lossless', false, 50, 'Encodes PNG to WebP with full alpha transparency.'],
  ['webp', 'jpeg', 'image', 'image-pdf-adapter', 'lossy', false, 50, 'Decodes WebP and encodes to compatible JPEG.', ['Alpha channel flattened to white.']],
  ['webp', 'png', 'image', 'image-pdf-adapter', 'lossless', false, 50, 'Decompresses WebP to lossless PNG raster.'],
  ['jpeg', 'pdf', 'pdf', 'image-pdf-adapter', 'lossless', false, 50, 'Embeds JPEG stream directly into PDF DCTDecode XObject.', ['Raster image wrapped in PDF.']],
  ['png', 'pdf', 'pdf', 'image-pdf-adapter', 'lossless', false, 50, 'Embeds PNG raster into PDF with alpha channel preservation.'],
  ['webp', 'pdf', 'pdf', 'image-pdf-adapter', 'lossless', false, 50, 'Transfers WebP raster into PDF pages.'],
  ['pdf', 'jpeg', 'image', 'image-pdf-adapter', 'lossy', false, 50, 'Renders PDF pages to JPEG rasters.', ['Vector fonts rasterized to pixels.']],
  ['pdf', 'png', 'image', 'image-pdf-adapter', 'lossless', false, 50, 'Renders PDF pages to crisp PNG rasters.', ['Rasterizes vector fonts; larger file size.']],
];

export const UNIVERSAL_CONVERSION_REGISTRY: ConversionDefinition[] = CONV_SPECS.map(
  ([inputFormat, outputFormat, category, engineId, fidelity, preservesMetadata, maxMb, lossinessExplanation, limitations]) => {
    const inFmt = FORMAT_MAP.get(inputFormat)!;
    const outFmt = FORMAT_MAP.get(outputFormat)!;
    return {
      id: `${inputFormat}-to-${outputFormat}`,
      category,
      inputFormat,
      outputFormat,
      inputMime: inFmt.mime,
      outputMime: outFmt.mime,
      inputExtension: inFmt.extension,
      outputExtension: outFmt.extension,
      engineId,
      executionMode: 'browser',
      status: 'supported',
      fidelity,
      preservesMetadata,
      limitations: limitations ?? [],
      maxInputBytes: maxMb * MB,
      lossinessExplanation,
    };
  }
);

const PAIR_MAP = new Map<string, ConversionDefinition>();
const OUTPUTS_BY_INPUT = new Map<string, FileFormat[]>();

for (const def of UNIVERSAL_CONVERSION_REGISTRY) {
  PAIR_MAP.set(`${def.inputFormat}->${def.outputFormat}`, def);
  PAIR_MAP.set(`${def.inputExtension}->${def.outputFormat}`, def);
  PAIR_MAP.set(`${def.inputFormat}->${def.outputExtension}`, def);
  PAIR_MAP.set(`${def.inputExtension}->${def.outputExtension}`, def);

  const outFmt = FORMAT_MAP.get(def.outputFormat);
  if (outFmt) {
    const list = OUTPUTS_BY_INPUT.get(def.inputFormat) || [];
    if (!list.includes(outFmt)) list.push(outFmt);
    OUTPUTS_BY_INPUT.set(def.inputFormat, list);
    if (def.inputExtension !== def.inputFormat) {
      OUTPUTS_BY_INPUT.set(def.inputExtension, list);
    }
  }
}

export const getSupportedFormats = (): FileFormat[] => SUPPORTED_FILE_FORMATS;
export const getFormatById = (id: string): FileFormat | undefined => FORMAT_MAP.get(id.toLowerCase().trim());
export const getAllConversionDefinitions = (): ConversionDefinition[] => UNIVERSAL_CONVERSION_REGISTRY;
export const getAvailableOutputsForFormat = (inputFormatId: string): FileFormat[] =>
  OUTPUTS_BY_INPUT.get(inputFormatId.toLowerCase().trim()) || [];
export const findConversionDefinition = (
  inputFormatId: string,
  outputFormatId: string
): ConversionDefinition | undefined =>
  PAIR_MAP.get(`${inputFormatId.toLowerCase().trim()}->${outputFormatId.toLowerCase().trim()}`);
