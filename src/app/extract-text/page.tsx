import Link from 'next/link';
import { TextExtractionView } from '@/features/text-extraction/components/TextExtractionView';
import { JsonLd } from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Extract Text from PDF — Digital PDF Page-by-Page Text Extractor',
  description:
    'Extract embedded digital text from multi-page PDF documents locally in your browser with page boundaries, reading-order reconstruction, clipboard copy, and .txt download.',
  path: '/extract-text',
  keywords: [
    'extract text from PDF',
    'PDF to TXT locally',
    'private PDF text extractor',
    'digital PDF text reader',
  ],
});

const EXTRACT_FAQS = [
  {
    question: 'Does Extract Text run OCR on scanned PDFs?',
    answer:
      'No. FileFlix extracts digital text layers using pdfjs-dist locally inside your browser. If a page returns fewer than 15 characters of digital text, FileFlix flags it honestly as a scanned or image-only page requiring dedicated OCR software.',
  },
  {
    question: 'Can I save extracted PDF text with page markers?',
    answer:
      'Yes. FileFlix separates text by page boundary and lets you copy the extracted output directly to your clipboard or download a plain UTF-8 .txt file.',
  },
];

export default function ExtractTextPage() {
  return (
    <div className="space-y-10">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Extract Text', path: '/extract-text' },
          ]),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix PDF Text Extractor',
            description:
              'Client-side digital PDF text extraction with page markers, reading-order sorting, scanned-page detection, clipboard copy, and TXT download.',
            path: '/extract-text',
            applicationCategory: 'UtilitiesApplication',
            featureList: [
              'Browser-local digital PDF text extraction via pdfjs-dist',
              'Per-page boundary markers and character counts',
              'Honest detection of scanned or image-only PDF pages (< 15 chars)',
              'One-click clipboard copy and plain .txt file export',
            ],
          }),
          buildFaqJsonLd(EXTRACT_FAQS),
        ]}
      />

      <TextExtractionView />

      <section aria-labelledby="extract-guide-heading" className="border-t border-line pt-8 max-w-4xl mx-auto space-y-6">
        <h2 id="extract-guide-heading" className="text-lg font-bold text-ink">
          How PDF Text Extraction Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-muted leading-relaxed">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Digital Text vs Scanned PDFs</h3>
            <p>
              Extracts digital text streams via <code className="font-mono">pdfjs-dist</code> locally in browser memory. Image-only or scanned pages (&lt; 15 chars) are flagged honestly as requiring OCR rather than guessing characters.
            </p>
          </div>
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Reading Order &amp; Related Tools</h3>
            <p>
              Reconstructs line breaks in top-to-bottom reading order. Multi-column layouts and visual tables may require manual review. Need to split or reorder pages first? Use{' '}
              <Link href="/pdf-studio" className="text-accent underline">PDF Studio</Link> or{' '}
              <Link href="/convert-files" className="text-accent underline">Convert Files</Link>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="extract-faq-heading" className="max-w-4xl mx-auto space-y-3 border-t border-line pt-6">
        <h2 id="extract-faq-heading" className="text-lg font-bold text-ink">PDF Text Extraction FAQ</h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {EXTRACT_FAQS.map((faq) => (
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
