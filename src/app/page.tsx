import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import {
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
  buildWebSiteJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'FileFlix — Browser-Local File Converter, PDF, Image & Exam Photo Studio',
  description:
    'Convert archives, CSV/JSON/XLSX data, SVG/ICO vectors, EPUB eBooks, images, and PDFs directly in your browser. Merge PDFs, extract digital text, and check exam photo specs with zero server file uploads.',
  path: '/',
  absoluteTitle: true,
  keywords: [
    'FileFlix',
    'online file converter',
    'browser-local PDF tools',
    'image compressor KB',
    'exam photo size checker',
    'extract text from PDF',
  ],
});

const TOOLS = [
  {
    href: '/convert-files',
    name: 'Convert Files',
    badge: '36 Conversions',
    summary:
      'Convert Archives (ZIP, TAR, TAR.GZ), Data (CSV, TSV, JSON, JSONL, YAML, XML, XLSX), Vectors (SVG, ICO), eBooks (EPUB, HTML, CBZ, TXT), Images, and PDFs locally.',
    formats: 'ZIP · CSV · JSON · XLSX · SVG · ICO · EPUB · JPG · PNG · WebP · PDF',
  },
  {
    href: '/image-studio',
    name: 'Image Studio',
    badge: 'Web Worker',
    summary:
      'Resize with aspect lock, crop exact pixel regions, convert formats, and compress to a target file size in KB inside a dedicated browser Web Worker.',
    formats: 'JPEG · PNG · WebP · GIF (input) → JPEG · PNG · WebP',
  },
  {
    href: '/application-studio',
    name: 'Application Studio',
    badge: 'Preset Validator',
    summary:
      'Prepare or verify photographs and signatures against cited U.S. Visa DS-160, U.S. Passport Renewal, France/Schengen, UPSC, and SSC CGL/CHSL notices.',
    formats: 'Exact px · Aspect ratio · KB bounds · Official source links',
  },
  {
    href: '/pdf-studio',
    name: 'PDF Studio',
    badge: 'Thumbnails',
    summary:
      'Merge multiple PDFs, preview lazy-rendered page thumbnails, rotate pages in 90° steps, reorder sequences, and extract selected pages locally.',
    formats: 'PDF Merge · Split · Rotate · Reorder · Re-parse Verification',
  },
  {
    href: '/extract-text',
    name: 'Extract Text',
    badge: 'Digital PDF',
    summary:
      'Read embedded PDF text page by page with clear page separators, copy directly to clipboard, or download clean UTF-8 .txt files.',
    formats: 'Multi-page PDF → Plain Text (.txt) · Scanned OCR warning',
  },
];

const HOME_FAQS = [
  {
    question: 'Does FileFlix upload my files to a remote server?',
    answer:
      'No. File conversions, PDF edits, text extraction, and image compression execute inside your browser using Web APIs, Canvas, Web Workers, pdf-lib, pdfjs-dist, and fflate. Generated downloads use local blob: URLs.',
  },
  {
    question: 'Which file formats can FileFlix convert today?',
    answer:
      'FileFlix currently registers 36 verified browser-local conversions across ZIP/TAR/TAR.GZ archives, CSV/TSV/JSON/JSONL/YAML/XML/XLSX data, SVG/ICO vectors, TXT/HTML/EPUB/CBZ eBooks, JPEG/PNG/WebP images, and PDF pages.',
  },
  {
    question: 'Can Extract Text read scanned image-only PDFs?',
    answer:
      'No. Extract Text reads digital text streams embedded inside PDFs via pdfjs-dist and flags pages with fewer than 15 characters as likely scanned or image-only requiring separate OCR software.',
  },
  {
    question: 'Does passing Application Studio checks guarantee visa or exam acceptance?',
    answer:
      'No. Application Studio checks measurable technical constraints such as pixel dimensions, container format, aspect ratio, and file size in KB, but cannot verify biometric background lighting, facial expression, or human review criteria.',
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <JsonLd
        data={[
          buildWebSiteJsonLd(),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix',
            description:
              'Browser-local file conversion, image optimization, PDF organization, text extraction, and application photo technical validation suite.',
            path: '/',
            applicationCategory: 'UtilitiesApplication',
            featureList: [
              '36 local multi-format file conversions across archive, data, vector, eBook, image, and PDF formats',
              'Web Worker image resize, crop, format conversion, and target-KB compression',
              'PDF merge, split, rotate, reorder, and lazy canvas page thumbnails',
              'Page-by-page digital PDF text extraction to TXT',
              'Source-cited visa and exam photo dimension and KB validation',
            ],
          }),
          buildFaqJsonLd(HOME_FAQS),
        ]}
      />

      <section className="max-w-3xl space-y-5">
        <p className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
          100% Browser-Local File Studio
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink leading-tight">
          Convert, edit, and validate files without server uploads.
        </h1>
        <p className="text-base text-muted leading-relaxed">
          FileFlix runs archive, spreadsheet, vector, eBook, image, and PDF tools inside your browser tab using client-side engines. Keep sensitive documents on your own device with no account required.
        </p>
        <div className="flex flex-wrap items-center gap-5 pt-1">
          <Link
            href="/convert-files"
            className="inline-flex items-center px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold rounded-[8px] transition-colors"
          >
            Open Convert Files
          </Link>
          <Link
            href="/image-studio"
            className="text-sm font-semibold text-ink hover:text-accent underline underline-offset-4"
          >
            Edit images in Image Studio
          </Link>
          <Link
            href="/pdf-studio"
            className="text-sm font-semibold text-ink hover:text-accent underline underline-offset-4"
          >
            Organize PDFs
          </Link>
        </div>
      </section>

      <section aria-labelledby="tools-heading" className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-line pb-3">
          <h2 id="tools-heading" className="text-xl font-bold text-ink">
            Available FileFlix Tools
          </h2>
          <span className="font-mono text-xs text-muted">Zero upload endpoints</span>
        </div>

        <ul className="divide-y divide-line border-t border-b border-line">
          {TOOLS.map((tool) => (
            <li key={tool.href} className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex items-center gap-3">
                  <Link href={tool.href} className="text-lg font-bold text-ink hover:text-accent transition-colors">
                    {tool.name}
                  </Link>
                  <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 bg-surface border border-line text-muted">
                    {tool.badge}
                  </span>
                </div>
                <p className="text-sm text-muted leading-relaxed">{tool.summary}</p>
                <p className="font-mono text-xs text-muted">{tool.formats}</p>
              </div>
              <Link
                href={tool.href}
                className="shrink-0 text-sm font-semibold text-accent hover:underline"
              >
                Launch {tool.name} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="how-it-works-heading" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-surface border border-line space-y-3">
          <h2 id="how-it-works-heading" className="text-lg font-bold text-ink">
            How Browser-Local Execution Works
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            When you open a file in FileFlix, JavaScript and Web Workers process bytes directly in local RAM. Images compress via HTML5 Canvas, PDFs restructure via <code className="font-mono text-xs">pdf-lib</code> and <code className="font-mono text-xs">pdfjs-dist</code>, and archives repack via <code className="font-mono text-xs">fflate</code> with traversal and decompression safeguards.
          </p>
          <p className="text-xs text-muted">
            Read our full architecture and boundaries in <Link href="/about" className="text-accent underline">About FileFlix</Link> and <Link href="/privacy" className="text-accent underline">Privacy Policy</Link>.
          </p>
        </div>

        <div className="p-6 bg-surface border border-line space-y-3">
          <h2 className="text-lg font-bold text-ink">Honest Technical Boundaries</h2>
          <ul className="space-y-1.5 text-sm text-muted list-disc list-inside">
            <li>Maximum file sizes depend on format safety caps and available browser memory.</li>
            <li>Encrypted PDFs and DRM-protected EPUBs are flagged cleanly and never bypassed.</li>
            <li>Scanned image-only PDFs are detected during text extraction rather than guessed with fake text.</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="home-faq-heading" className="space-y-4 border-t border-line pt-8">
        <h2 id="home-faq-heading" className="text-xl font-bold text-ink">
          Frequently Asked Questions
        </h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {HOME_FAQS.map((faq) => (
            <div key={faq.question} className="py-4 space-y-1.5">
              <dt className="text-sm font-bold text-ink">{faq.question}</dt>
              <dd className="text-sm text-muted leading-relaxed">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
