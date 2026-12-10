import Link from 'next/link';
import ConverterWorkspace from '@/features/conversion-engine/components/ConverterWorkspace';
import { JsonLd } from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Online File Converter — Archive, Data, Vector, eBook, Image & PDF Tools',
  description:
    'Convert ZIP/TAR/TAR.GZ archives, CSV/TSV/JSON/YAML/XML/XLSX data, SVG/ICO icons, TXT/HTML/EPUB/CBZ eBooks, JPEG/PNG/WebP images, and PDFs directly in your browser.',
  path: '/convert-files',
  keywords: [
    'online file converter',
    'CSV to JSON',
    'SVG to PNG',
    'PNG to ICO',
    'EPUB converter',
    'images to PDF',
    'PDF to JPG',
  ],
});

const CONVERT_FAQS = [
  {
    question: 'How does FileFlix detect input file formats?',
    answer:
      'FileFlix inspects binary magic bytes and container signatures (such as ZIP, PNG, JPEG, WebP, GZIP, and PDF headers) alongside structural text syntax for CSV, TSV, JSON, JSONL, YAML, XML, SVG, and HTML rather than trusting filenames alone.',
  },
  {
    question: 'Does converting JPEG to PNG restore lost image quality?',
    answer:
      'No. Converting a lossy JPEG to lossless PNG prevents further compression artifacts, but cannot recover detail discarded when the original JPEG was saved.',
  },
  {
    question: 'Is SVG conversion safe against embedded scripts?',
    answer:
      'Yes. SVG inputs are sanitized to strip script tags, event handlers, and external fetches before rasterizing to PNG, JPEG, WebP, ICO, or rasterized PDF.',
  },
];

export default function ConvertFilesPage() {
  return (
    <div className="space-y-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Convert Files', path: '/convert-files' },
          ]),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix Universal File Converter',
            description:
              'Browser-local multi-format converter supporting 36 registered archive, spreadsheet/data, vector/ICO, eBook, raster image, and PDF conversion workflows.',
            path: '/convert-files',
            applicationCategory: 'UtilitiesApplication',
            featureList: [
              'Archive repacking between ZIP, TAR, and TAR.GZ',
              'Data conversion across CSV, TSV, JSON, JSONL, YAML, XML, and XLSX',
              'Sanitized SVG rasterization to PNG, JPEG, WebP, ICO, and PDF',
              'Multi-resolution Windows ICO creation from SVG, PNG, or JPEG',
              'W3C EPUB 3.3 generation from TXT/HTML, EPUB text extraction, and CBZ to PDF',
            ],
          }),
          buildFaqJsonLd(CONVERT_FAQS),
        ]}
      />

      <ConverterWorkspace />

      <section aria-labelledby="supported-matrix-heading" className="border-t border-line pt-8 space-y-6">
        <div className="space-y-2">
          <h2 id="supported-matrix-heading" className="text-xl font-bold text-ink">
            Supported Browser-Local Conversions
          </h2>
          <p className="text-sm text-muted max-w-3xl leading-relaxed">
            Every option in the converter comes from a central capability registry of implemented, verified pairs. FileFlix validates both source signatures and generated output containers locally in browser memory.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-xs text-muted leading-relaxed">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Archives (up to 50 MB)</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Repack:</strong> ZIP → TAR, TAR → ZIP, TAR ↔ TAR.GZ, TAR.GZ → ZIP</li>
              <li><strong className="text-ink">Guards:</strong> Path traversal checks, ratio bounds, and entry limits protect against unsafe archives.</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Data &amp; Spreadsheets (up to 25 MB)</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Tabular:</strong> CSV ↔ JSON, CSV ↔ TSV, CSV ↔ XLSX, XLSX ↔ JSON</li>
              <li><strong className="text-ink">Structured:</strong> JSON ↔ YAML, JSON ↔ XML, JSON ↔ JSONL</li>
              <li><strong className="text-ink">Safety:</strong> Formula-injection escaping for CSV and XXE protection for XML.</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Vector &amp; Icons (up to 20 MB)</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">SVG Export:</strong> SVG → PNG, JPEG, WebP, ICO, or rasterized PDF</li>
              <li><strong className="text-ink">Icon Bundle:</strong> PNG/JPEG → multi-size ICO (16–256 px)</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">eBooks (up to 20–50 MB)</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Publish:</strong> TXT / sanitized HTML → EPUB 3.3 package</li>
              <li><strong className="text-ink">Read/Pack:</strong> EPUB → TXT (no DRM bypass), CBZ → PDF</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Images &amp; PDFs (up to 50 MB)</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Images:</strong> JPEG ↔ PNG ↔ WebP (alpha preserved where supported)</li>
              <li><strong className="text-ink">Documents:</strong> JPEG / PNG / WebP → PDF, PDF → JPEG / PNG (with ZIP option)</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Specialized FileFlix Studios</h3>
            <p>
              Need precise pixel resizing, page thumbnails, or exam photo presets? Use{' '}
              <Link href="/image-studio" className="text-accent underline">Image Studio</Link>,{' '}
              <Link href="/pdf-studio" className="text-accent underline">PDF Studio</Link>, or{' '}
              <Link href="/application-studio" className="text-accent underline">Application Studio</Link>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="convert-faq-heading" className="space-y-3 border-t border-line pt-6">
        <h2 id="convert-faq-heading" className="text-lg font-bold text-ink">
          Conversion FAQ
        </h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {CONVERT_FAQS.map((faq) => (
            <div key={faq.question} className="py-3.5 space-y-1">
              <dt className="text-sm font-bold text-ink">{faq.question}</dt>
              <dd className="text-sm text-muted leading-relaxed">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
