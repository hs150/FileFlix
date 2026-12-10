import type { Metadata } from 'next';
import { TextExtractionView } from '@/features/text-extraction/components/TextExtractionView';

export const metadata: Metadata = {
  title: 'Extract Text from PDF — Local & Private PDF Text Extractor | FileFix',
  description:
    'Extract text from PDF documents page by page directly in your browser. Distinguishes text-based from scanned PDFs honestly with instant .txt export and zero server uploads.',
};

export default function ExtractTextPage() {
  return (
    <div className="space-y-10">
      <TextExtractionView />
      <section className="border-t border-neutral-200 pt-8 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-neutral-600 leading-relaxed">
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Digital Text vs Scanned PDFs</h3>
          <p>
            Extracts digital text streams via <code>pdfjs-dist</code> locally in browser memory. Image-only or scanned pages (&lt; 15 chars) are flagged honestly as requiring OCR.
          </p>
        </div>
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Reading Order</h3>
          <p>
            Reconstructs line breaks in top-to-bottom reading order. Multi-column layouts and visual tables may not align into rigid spreadsheet columns.
          </p>
        </div>
      </section>
    </div>
  );
}
