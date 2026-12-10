import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Privacy Policy — How FileFlix Handles Files Locally',
  description:
    'FileFlix processes user files locally in your browser without file upload servers, user accounts, or application tracking cookies.',
  path: '/privacy',
  keywords: ['FileFlix privacy policy', 'local browser file processing', 'no upload converter'],
});

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ])}
      />

      <header className="space-y-3 border-b border-line pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
          Privacy &amp; Data Handling
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Privacy Policy</h1>
        <p className="text-sm text-muted leading-relaxed">
          FileFlix is designed around client-side execution so your source files, photos, PDFs, and extracted document text remain on your own device during processing.
        </p>
      </header>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">1. User Files &amp; Extracted Content</h2>
        <p className="text-muted">
          When you select or drop a file into Convert Files, Image Studio, Application Studio, PDF Studio, or Extract Text, the browser reads that file into local memory (<code className="font-mono text-xs">ArrayBuffer</code>, <code className="font-mono text-xs">Blob</code>, or Web Worker buffers) and generates downloadable results via local <code className="font-mono text-xs">blob:</code> URLs. FileFlix has no backend file-upload API, no storage bucket, and no database holding user files.
        </p>
      </section>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">2. Network Requests &amp; Static Asset Hosting</h2>
        <p className="text-muted">
          Loading FileFlix in your browser fetches the application shell, stylesheets, JavaScript bundles, logo assets, and the local PDF worker script (<code className="font-mono text-xs">/pdf.worker.min.mjs</code>) from our static/edge web host (Cloudflare Workers at <code className="font-mono text-xs">https://fileflix.hs150harsh.workers.dev</code>) along with configured typography assets. Standard web server infrastructure may log routine HTTP access metadata (such as requested page URLs and response status codes) to deliver pages reliably, without access to files you process locally in your browser.
        </p>
      </section>

      <section className="space-y-3 text-sm text-ink leading-relaxed">
        <h2 className="text-lg font-bold">3. Accounts, Tracking &amp; External Links</h2>
        <ul className="space-y-2 text-muted list-disc list-inside">
          <li><strong>No accounts or sign-ins:</strong> FileFlix does not require registration or store user profiles.</li>
          <li><strong>No application cookies or ad trackers:</strong> The FileFlix client codebase does not set behavioral advertising cookies or third-party analytics trackers.</li>
          <li><strong>External official links:</strong> Application Studio links to official government portals (such as <code className="font-mono text-xs">travel.state.gov</code>, <code className="font-mono text-xs">france-visas.gouv.fr</code>, <code className="font-mono text-xs">upsconline.gov.in</code>, and <code className="font-mono text-xs">ssc.gov.in</code>) for reference verification; visiting those external sites is governed by their respective policies.</li>
        </ul>
      </section>

      <section className="space-y-3 border-t border-line pt-6 text-sm">
        <h2 className="text-lg font-bold text-ink">Related Documentation</h2>
        <div className="flex flex-wrap gap-4 font-semibold text-accent">
          <Link href="/terms" className="hover:underline">Terms of Service →</Link>
          <Link href="/about" className="hover:underline">About FileFlix →</Link>
          <Link href="/contact" className="hover:underline">Contact &amp; Support →</Link>
        </div>
      </section>
    </div>
  );
}
