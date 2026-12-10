import Link from 'next/link';
import { ImageStudioView } from '@/features/image-studio/components/ImageStudioView';
import { JsonLd } from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Image Studio — Resize, Crop & Compress JPEG, PNG & WebP Locally',
  description:
    'Resize with aspect lock, crop exact regions, convert between JPEG, PNG, and WebP, and compress images to a target file size in KB inside a browser Web Worker.',
  path: '/image-studio',
  keywords: [
    'online image compressor KB',
    'resize image in browser',
    'crop JPEG PNG WebP',
    'private image optimizer',
  ],
});

const IMAGE_FAQS = [
  {
    question: 'How does Image Studio hit a target file size in KB?',
    answer:
      'FileFlix runs a bounded binary search across encoding quality inside a dedicated Web Worker. If full resolution cannot physically fit inside an extreme KB limit, it reports the attainable floor honestly and lets you choose downscaling.',
  },
  {
    question: 'What happens to transparency when converting PNG to JPEG?',
    answer:
      'JPEG does not support alpha transparency, so transparent areas are flattened onto a solid white background. Export to PNG or WebP if you need transparency preserved.',
  },
];

export default function ImageStudioPage() {
  return (
    <div className="space-y-10">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Image Studio', path: '/image-studio' },
          ]),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix Image Studio',
            description:
              'Client-side image resizer, cropper, format converter, and target-KB compressor running in a browser Web Worker.',
            path: '/image-studio',
            applicationCategory: 'MultimediaApplication',
            featureList: [
              'Aspect-locked and custom pixel resizing',
              'Manual pixel coordinate cropping',
              'JPEG, PNG, and WebP output conversion',
              'Bounded binary-search target KB compression in a Web Worker',
              'Input magic-byte validation up to 50 MB',
            ],
          }),
          buildFaqJsonLd(IMAGE_FAQS),
        ]}
      />

      <ImageStudioView />

      <section aria-labelledby="image-guide-heading" className="border-t border-line pt-8 max-w-4xl mx-auto space-y-6">
        <h2 id="image-guide-heading" className="text-lg font-bold text-ink">
          Image Processing Specifications &amp; Guide
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-muted leading-relaxed">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Supported Formats &amp; Constraints</h3>
            <ul className="space-y-1 list-disc list-inside">
              <li><strong className="text-ink">Input:</strong> JPEG, PNG, WebP, and GIF up to 50 MB.</li>
              <li><strong className="text-ink">Output:</strong> JPEG (lossy), WebP (lossy/lossless), PNG (lossless).</li>
              <li><strong className="text-ink">Transparency:</strong> Preserved in PNG/WebP; flattened to white in JPEG.</li>
            </ul>
          </div>
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Target File Size (KB) &amp; Related Tools</h3>
            <p>
              Target file size uses a bounded binary search over encoding parameters inside a Web Worker. Need exam/visa presets or multi-image PDF export? Try{' '}
              <Link href="/application-studio" className="text-accent underline">Application Studio</Link> or{' '}
              <Link href="/convert-files" className="text-accent underline">Convert Files</Link>.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="image-faq-heading" className="max-w-4xl mx-auto space-y-3 border-t border-line pt-6">
        <h2 id="image-faq-heading" className="text-lg font-bold text-ink">Image Studio FAQ</h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {IMAGE_FAQS.map((faq) => (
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
