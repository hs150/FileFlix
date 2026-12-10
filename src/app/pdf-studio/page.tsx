import type { Metadata } from 'next';
import { PDFStudioView } from '@/features/pdf-studio/components/PDFStudioView';

export const metadata: Metadata = {
  title: 'PDF Studio — Merge, Split, Rotate & Reorder PDFs Locally | FileFix',
  description:
    'Combine multiple PDF files, rotate individual pages, extract page ranges, and reorder document structure locally in your browser. 100% private with zero file uploads.',
};

export default function PDFStudioPage() {
  return (
    <div className="space-y-10">
      <PDFStudioView />
      <section className="border-t border-neutral-200 pt-8 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-neutral-600 leading-relaxed">
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Features &amp; Guarantees</h3>
          <ul className="space-y-1 list-disc list-inside">
            <li><strong>Merge:</strong> Combine PDFs in your specified order.</li>
            <li><strong>Rotate &amp; Split:</strong> Rotate pages in 90° steps and extract selected pages.</li>
            <li><strong>Output Verification:</strong> Exported PDFs are re-parsed in memory before download.</li>
          </ul>
        </div>
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Encrypted Document Policy</h3>
          <p>
            Password-protected PDFs trigger an encrypted file notice. FileFix does not bypass document passwords or digital rights locks.
          </p>
        </div>
      </section>
    </div>
  );
}
