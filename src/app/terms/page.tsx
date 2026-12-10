import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Terms of Service — Usage Boundaries & Disclaimers',
  description:
    'Terms and technical disclaimers for using FileFlix client-side conversion, PDF, image, and application photo checking tools.',
  path: '/terms',
  keywords: ['FileFlix terms of service', 'browser tool disclaimer', 'application photo disclaimer'],
});

export default function TermsPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Terms of Service', path: '/terms' },
        ])}
      />

      <header className="space-y-3 border-b border-line pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
          Usage Terms &amp; Boundaries
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Terms of Service</h1>
        <p className="text-sm text-muted leading-relaxed">
          By using FileFlix tools in your web browser, you acknowledge the scope, technical limitations, and user responsibilities below.
        </p>
      </header>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">1. Client-Side Utility Provided &ldquo;As Is&rdquo;</h2>
        <p className="text-muted">
          FileFlix is provided free of charge as a browser-local technical tool without warranty of uninterrupted availability or suitability for every workflow. Processing speed and maximum supported file sizes depend on your browser version and available device memory. Always retain backup copies of original files before saving transformed outputs.
        </p>
      </section>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">2. No Guarantee of Government or Portal Acceptance</h2>
        <p className="text-muted">
          In Application Studio, automated checks measure verifiable file properties such as pixel dimensions, container format, aspect ratio, and byte size. FileFlix cannot verify facial expression, eye alignment, head centering, shadow uniformity, background color, print quality, or live portal rules. Where an authority requires an unedited original photograph (for example, U.S. Passport Online Renewal), FileFlix provides inspection guidance only and never guarantees application acceptance.
        </p>
      </section>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">3. Permitted Content &amp; Rights Compliance</h2>
        <ul className="space-y-2 text-muted list-disc list-inside">
          <li>You are responsible for ensuring you hold rights or permission to process, convert, or redistribute any files you open in FileFlix.</li>
          <li>FileFlix enforces security guards against malformed archives, path traversal, script-injected SVGs, and spreadsheet formula payloads.</li>
          <li>FileFlix does not circumvent document encryption passwords or Digital Rights Management (DRM) protections on PDFs or eBooks.</li>
        </ul>
      </section>

      <section className="space-y-3 border-t border-line pt-6 text-sm">
        <h2 className="text-lg font-bold text-ink">Related Pages</h2>
        <div className="flex flex-wrap gap-4 font-semibold text-accent">
          <Link href="/privacy" className="hover:underline">Privacy Policy →</Link>
          <Link href="/about" className="hover:underline">About FileFlix →</Link>
          <Link href="/contact" className="hover:underline">Contact →</Link>
        </div>
      </section>
    </div>
  );
}
