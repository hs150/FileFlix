import Link from 'next/link';
import { PDFStudioView } from '@/features/pdf-studio/components/PDFStudioView';
import { JsonLd } from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'PDF Studio — Merge, Split, Rotate, Reorder & Preview PDFs Locally',
  description:
    'Combine multiple PDF files, inspect lazy-rendered visual page thumbnails, rotate pages in 90-degree increments, extract selected pages, and reorder sequences inside your browser.',
  path: '/pdf-studio',
  keywords: [
    'merge PDF locally',
    'split PDF pages browser',
    'rotate reorder PDF pages',
    'private PDF editor',
  ],
});

const PDF_FAQS = [
  {
    question: 'Can PDF Studio unlock password-protected PDF files?',
    answer:
      'No. FileFlix detects encrypted PDF documents and reports an encrypted-file notice cleanly without bypassing document passwords or permissions.',
  },
  {
    question: 'Do rotated and reordered pages stay intact in the exported PDF?',
    answer:
      'Yes. Page order and 90-degree rotation adjustments in Organize mode are written directly into the exported PDF structure via pdf-lib and verified in memory before download.',
  },
];

export default function PDFStudioPage() {
  return (
    <div className="space-y-10">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'PDF Studio', path: '/pdf-studio' },
          ]),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix PDF Studio',
            description:
              'Browser-local PDF organizer with multi-document merge, lazy canvas page thumbnails, page rotation, reordering, and selected-page extraction.',
            path: '/pdf-studio',
            applicationCategory: 'BusinessApplication',
            featureList: [
              'Merge multiple PDF documents in custom file order',
              'Lazy canvas visual page thumbnails capped at 2 concurrent renders',
              'Rotate individual pages or all pages in 90-degree increments',
              'Reorder pages and extract selected page ranges',
              'In-memory exported PDF re-parse verification',
            ],
          }),
          buildFaqJsonLd(PDF_FAQS),
        ]}
      />

      <PDFStudioView />

      <section aria-labelledby="pdf-guide-heading" className="border-t border-line pt-8 max-w-4xl mx-auto space-y-6">
        <h2 id="pdf-guide-heading" className="text-lg font-bold text-ink">
          PDF Studio Capabilities &amp; Document Policy
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-muted leading-relaxed">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Features &amp; Verification</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Merge &amp; Thumbnails:</strong> Combine PDFs and inspect page previews rendered locally with bounded memory.</li>
              <li><strong className="text-ink">Rotate &amp; Split:</strong> Rotate pages in 90° steps and extract selected pages in exact sequence.</li>
              <li><strong className="text-ink">Output Check:</strong> Exported PDFs are re-parsed in memory before generating your download link.</li>
            </ul>
          </div>
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Encrypted Document Policy &amp; Next Steps</h3>
            <p>
              Password-protected PDFs trigger an encrypted file notice. FileFlix does not bypass document passwords or digital rights locks. Want text out of a PDF or images out of pages? Open{' '}
              <Link href="/extract-text" className="text-accent underline">Extract Text</Link> or{' '}
              <Link href="/convert-files" className="text-accent underline">Convert Files</Link>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="pdf-faq-heading" className="max-w-4xl mx-auto space-y-3 border-t border-line pt-6">
        <h2 id="pdf-faq-heading" className="text-lg font-bold text-ink">PDF Studio FAQ</h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {PDF_FAQS.map((faq) => (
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
