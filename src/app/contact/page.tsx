import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import { buildBreadcrumbJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Contact & Issue Guidance',
  description:
    'How FileFlix support and troubleshooting work, browser compatibility checks, and portal specification reporting guidance.',
  path: '/contact',
  keywords: ['FileFlix contact', 'FileFlix troubleshooting', 'report preset update'],
});

export default function ContactPage() {
  return (
    <div className="max-w-4xl space-y-8">
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: 'Home', path: '/' },
          { name: 'Contact', path: '/contact' },
        ])}
      />

      <header className="space-y-3 border-b border-line pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-accent font-semibold">
          Support &amp; Troubleshooting
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-ink">Contact FileFlix</h1>
        <p className="text-sm text-muted leading-relaxed">
          FileFlix does not collect user accounts or run a support ticketing backend that receives your files. Before troubleshooting or escalating an issue, review the verified local diagnostic checks below.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
        <div className="p-5 bg-surface border border-line space-y-2">
          <h2 className="font-bold text-ink">Common Browser Checks</h2>
          <ul className="space-y-1.5 text-muted list-disc list-inside">
            <li><strong>Large PDFs or Archives:</strong> Close unused browser tabs if memory allocation fails on large files.</li>
            <li><strong>WebP / Image Export:</strong> Use an up-to-date Chromium, Firefox, or Safari release for native canvas encoding.</li>
            <li><strong>Encrypted PDF / DRM EPUB Notices:</strong> Unlock files cleanly in their originating software first; FileFlix rejects password-protected containers.</li>
          </ul>
        </div>
        <div className="p-5 bg-surface border border-line space-y-2">
          <h2 className="font-bold text-ink">Official Preset Updates</h2>
          <p className="text-muted leading-relaxed">
            Government examination notices and consular photo portals update periodically. Always cross-check the cited source URL printed inside <Link href="/application-studio" className="text-accent underline">Application Studio</Link> against your active portal notice before final submission.
          </p>
        </div>
      </section>

      <section className="p-5 bg-surface border border-line text-sm space-y-2">
        <h2 className="font-bold text-ink">Direct Operator Contact</h2>
        <p className="text-muted leading-relaxed">
          No external email mailbox or third-party helpdesk form is embedded on this static build so no personal contact details are collected. If you host or maintain this deployment on Cloudflare Workers (<code className="font-mono text-xs">fileflix.hs150harsh.workers.dev</code>), add your preferred public support email or repository issue tracker URL here before publishing support channels.
        </p>
      </section>
    </div>
  );
}
