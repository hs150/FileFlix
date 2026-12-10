import Link from 'next/link';
import { ApplicationStudioView } from '@/features/application-studio/components/ApplicationStudioView';
import { JsonLd } from '@/components/JsonLd';
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildPageMetadata,
  buildSoftwareApplicationJsonLd,
} from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Application Photo & Signature Validator — DS-160, Passport, UPSC & SSC',
  description:
    'Prepare or inspect visa photos and exam signatures locally against cited U.S. DS-160, U.S. Passport Renewal, France/Schengen, UPSC OTR, SSC CGL 2026, and SSC CHSL 2026 rules.',
  path: '/application-studio',
  keywords: [
    'DS-160 photo resizer',
    'US passport renewal photo checker',
    'UPSC OTR photo signature size',
    'SSC CGL 2026 signature size',
    'SSC CHSL 2026 signature size',
    'France Schengen visa photo rules',
  ],
});

const APP_FAQS = [
  {
    question: 'Why are U.S. Passport Online Renewal and France/Schengen in Inspection Mode?',
    answer:
      'U.S. Passport Online Renewal rules strictly prohibit software-edited photographs and require submitting an original photo between 54 KB and 10 MB to use the government cropping tool. France-Visas central guidance specifies physical millimeter dimensions without universal pixel/KB rules, so FileFlix checks baseline properties instead of inventing digital caps.',
  },
  {
    question: 'Does SSC CGL 2026 use the same signature dimensions as SSC CHSL 2026?',
    answer:
      'No. While both official notices require JPEG/JPG between 10 KB and 20 KB, SSC CGL 2026 lists approximately 4.0 × 2.0 cm (~2:1 ratio) whereas SSC CHSL 2026 lists approximately 6.0 × 2.0 cm (~3:1 ratio). Also note SSC notices require live portal/app webcam capture for candidate photographs.',
  },
  {
    question: 'Does passing technical checks guarantee my application photo will be accepted?',
    answer:
      'No. Passing automated checks confirms verifiable pixel dimensions, aspect ratio, file format, and KB size. You must still visually confirm neutral expression, uniform lighting, background color, and biometric alignment.',
  },
];

export default function ApplicationStudioPage() {
  return (
    <div className="space-y-12">
      <JsonLd
        data={[
          buildBreadcrumbJsonLd([
            { name: 'Home', path: '/' },
            { name: 'Application Studio', path: '/application-studio' },
          ]),
          buildSoftwareApplicationJsonLd({
            name: 'FileFlix Application Studio',
            description:
              'Browser-local technical validator and photo/signature preparation tool using source-cited U.S., Schengen, UPSC, and SSC application specifications.',
            path: '/application-studio',
            applicationCategory: 'UtilitiesApplication',
            featureList: [
              'U.S. Visa DS-160 exact 1:1 square 600–1200 px and <= 240 KB fitting and checks',
              'U.S. Passport Online Renewal unmodified 54 KB–10 MB inspection mode',
              'France / Schengen physical 35×45 mm guidance inspection mode',
              'UPSC OTR generic 350–1000 px and 20–300 KB photo/signature fitting',
              'Separate SSC CGL 2026 (~4×2 cm) and SSC CHSL 2026 (~6×2 cm) 10–20 KB signature presets',
            ],
          }),
          buildFaqJsonLd(APP_FAQS),
        ]}
      />

      <ApplicationStudioView />

      <section aria-labelledby="presets-overview-heading" className="border-t border-line pt-8 max-w-4xl space-y-6">
        <div className="space-y-2">
          <h2 id="presets-overview-heading" className="text-xl font-bold text-ink">
            Verified Preset Specifications &amp; Operational Modes
          </h2>
          <p className="text-sm text-muted leading-relaxed">
            Each profile distinguishes official government parameters from visual checks that cannot be automated in the browser. Profiles whose rules disallow third-party software editing run strictly in inspection mode.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-muted leading-relaxed">
          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Technical Fitting &amp; Validation Profiles</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong className="text-ink">U.S. Visa DS-160:</strong> Exact square (`width === height`), 600×600 to 1200×1200 px, JPEG, max 240 KB.</li>
              <li><strong className="text-ink">UPSC OTR Photo &amp; Signature:</strong> Square 350×350 to 1000×1000 px, JPEG, 20–300 KB.</li>
              <li><strong className="text-ink">SSC CGL / CHSL 2026 Signatures:</strong> Separate ~4×2 cm and ~6×2 cm profiles, 10–20 KB JPEG, white-padded without altering signature strokes.</li>
            </ul>
          </div>

          <div className="p-5 bg-surface border border-line space-y-2">
            <h3 className="font-bold text-ink text-sm">Inspection &amp; Instruction-Only Profiles</h3>
            <ul className="space-y-1.5 list-disc list-inside">
              <li><strong className="text-ink">U.S. Passport Online Renewal:</strong> Verifies 54 KB–10 MB across JPG/PNG/HEIC/HEIF without exporting altered submission images.</li>
              <li><strong className="text-ink">France / Schengen Visa:</strong> Displays 35×45 mm physical &amp; 70–80% face-height guidance without inventing unverified portal pixel limits.</li>
              <li>For general custom cropping without portal rules, open <Link href="/image-studio" className="text-accent underline">Image Studio</Link>.</li>
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="app-faq-heading" className="max-w-4xl space-y-3 border-t border-line pt-6">
        <h2 id="app-faq-heading" className="text-lg font-bold text-ink">
          Application Photo FAQ
        </h2>
        <dl className="divide-y divide-line border-t border-b border-line">
          {APP_FAQS.map((faq) => (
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
