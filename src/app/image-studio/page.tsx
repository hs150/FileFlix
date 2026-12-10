import type { Metadata } from 'next';
import { ImageStudioView } from '@/features/image-studio/components/ImageStudioView';

export const metadata: Metadata = {
  title: 'Image Studio — Resize, Crop & Compress Images Locally | FileFix',
  description:
    'Free client-side image editor to resize, crop, convert, and compress JPEG, PNG, and WebP images. Set exact dimensions or target file size in KB. 100% private in-browser processing.',
};

export default function ImageStudioPage() {
  return (
    <div className="space-y-10">
      <ImageStudioView />
      <section className="border-t border-neutral-200 pt-8 max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-neutral-600 leading-relaxed">
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Supported Formats &amp; Constraints</h3>
          <ul className="space-y-1 list-disc list-inside">
            <li><strong>Input:</strong> JPEG, PNG, WebP, and GIF up to 50 MB.</li>
            <li><strong>Output:</strong> JPEG (lossy), WebP (high efficiency), PNG (lossless).</li>
            <li><strong>Transparency:</strong> Preserved in PNG/WebP; flattened to white in JPEG.</li>
          </ul>
        </div>
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2">
          <h3 className="font-bold text-neutral-900 text-sm">Target File Size (KB) Behavior</h3>
          <p>
            Target file size uses a bounded binary search over encoding parameters inside a Web Worker. When exact targets are unattainable at full resolution, transparent feedback is shown with optional downscaling.
          </p>
        </div>
      </section>
    </div>
  );
}
