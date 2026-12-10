import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'About FileFlix — Architecture, Local Execution & Supported Tools',
  description:
    'Learn how FileFlix processes conversions, images, PDFs, text extraction, and exam photo checks directly in your browser without file upload servers.',
  path: '/about',
  keywords: ['About FileFlix', 'browser-local file tools', 'client-side PDF and image utility'],
});

export default function AboutPage() {
  return (
    <div className="max-w-4xl space-y-10">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'About', path: '/about' },
        ])}
      />

      <header className="space-y-3 border-b border-line pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
          Platform Architecture
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">About FileFlix</h1>
        <p className="text-base text-muted leading-relaxed">
          FileFlix is a browser-local file utility suite combining multi-format file conversion, raster image editing, PDF organization, digital PDF text extraction, and application photo/signature technical validation in one unified web application.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-ink">How Processing Works</h2>
        <p className="text-sm text-muted leading-relaxed">
          Instead of uploading sensitive documents or photographs to remote conversion queues, FileFlix runs transformations inside your browser tab using standard Web APIs, dedicated Web Workers, and bundled client-side engines:
        </p>
        <ul className="space-y-2 text-sm text-ink list-disc list-inside bg-surface p-5 border border-line">
          <li><strong>Images &amp; Vector Rasterization:</strong> HTML5 Canvas encoding inside Web Workers for JPEG, PNG, WebP, SVG rasterization, and binary ICO bundling.</li>
          <li><strong>PDF Operations &amp; Text Streams:</strong> <code className="font-mono text-xs">pdf-lib</code> for browser-local merge/split/rotate/export and <code className="font-mono text-xs">pdfjs-dist</code> with bundled <code className="font-mono text-xs">pdf.worker.min.mjs</code> for page thumbnails and digital text extraction.</li>
          <li><strong>Archives, Data &amp; eBooks:</strong> <code className="font-mono text-xs">fflate</code> for ZIP/GZIP/TAR/EPUB containers, <code className="font-mono text-xs">js-yaml</code> for YAML/JSON parsing, and RFC 4180 CSV/TSV/XML/OpenXML engines with formula-injection and traversal guards.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-ink">Deliberate Boundaries &amp; Limitations</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink">Supported Today</h3>
            <ul className="space-y-1.5 text-muted list-disc list-inside">
              <li>36 registered conversion routes across Archives, Data, Vectors, eBooks, Images, and PDFs.</li>
              <li>JPEG, PNG, WebP resize, crop, and KB target compression.</li>
              <li>PDF merge, split, rotate, reorder, page thumbnails, and digital text extraction.</li>
              <li>Source-cited application dimension/KB checks for U.S. Visa DS-160, U.S. Passport Renewal, France/Schengen guidance, UPSC, and SSC notices.</li>
            </ul>
          </div>
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink">Explicitly Not Claimed</h3>
            <ul className="space-y-1.5 text-muted list-disc list-inside">
              <li>No optical character recognition (OCR) on scanned image-only PDFs.</li>
              <li>No video or audio transcoding.</li>
              <li>No password-cracking on encrypted PDFs or DRM removal on protected EPUB files.</li>
              <li>No biometric facial approval guarantee (eye position, background lighting, or neutral expression must be checked visually).</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-3 border-t border-line pt-6">
        <h2 className="text-xl font-bold text-ink">Explore FileFlix Tools</h2>
        <div className="flex flex-wrap gap-3 text-sm font-semibold">
          <Link href="/convert-files" className="text-accent hover:underline">Convert Files →</Link>
          <Link href="/image-studio" className="text-accent hover:underline">Image Studio →</Link>
          <Link href="/application-studio" className="text-accent hover:underline">Application Studio →</Link>
          <Link href="/pdf-studio" className="text-accent hover:underline">PDF Studio →</Link>
          <Link href="/extract-text" className="text-accent hover:underline">Extract Text →</Link>
        </div>
      </section>
    </div>
  );
}
