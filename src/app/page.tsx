import Link from "next/link";

const SPECIALIZED_STUDIOS = [
  {
    href: "/application-studio",
    title: "Application Studio",
    description: "Prepare photos and signatures for U.S. Visas, Passports, UPSC, and SSC applications with exact pixel and KB checks.",
    cta: "Open Application Studio",
  },
  {
    href: "/image-studio",
    title: "Image Studio",
    description: "Resize, crop, and compress JPEG, PNG, and WebP images inside a Web Worker with target KB search.",
    cta: "Open Image Studio",
  },
  {
    href: "/pdf-studio",
    title: "PDF Studio",
    description: "Merge multiple PDFs, preview page thumbnails, rotate pages, reorder sequences, and extract page subsets locally.",
    cta: "Open PDF Studio",
  },
  {
    href: "/extract-text",
    title: "Text Extraction",
    description: "Extract digital text from PDFs page-by-page, detect scanned pages that need OCR, and export to .txt.",
    cta: "Open Text Extraction",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      {/* Left-aligned opening block with one primary button (8px radius) and one text link */}
      <section className="text-left max-w-3xl space-y-5 pt-4">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-neutral-900">
          Fix, convert, and compress files with <span className="text-red-600">zero upload privacy</span>.
        </h1>
        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
          Solve file tasks without accounts, paywalls, or remote uploads. Everything executes directly in your browser sandbox.
        </p>
        <div className="flex flex-wrap items-center gap-6 pt-1">
          <Link
            href="/convert-files"
            className="inline-block px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-[8px] transition-colors"
          >
            Convert Files
          </Link>
          <Link
            href="/pdf-studio"
            className="text-sm font-semibold text-neutral-900 hover:text-red-600 underline underline-offset-4 transition-colors"
          >
            Open PDF Studio &rarr;
          </Link>
        </div>
      </section>

      {/* Primary wide block for Universal Conversion Engine (0px radius) */}
      <section className="border border-neutral-200 border-l-4 border-l-red-600 bg-white p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="text-lg font-bold text-neutral-900">Universal Conversion Hub</h2>
          <p className="text-sm text-neutral-600 leading-relaxed">
            Convert ZIP, TAR, GZIP, CSV, TSV, JSON, YAML, XML, XLSX, SVG, ICO, EPUB, CBZ, JPEG, PNG, WebP, and PDF using content-verified local adapters.
          </p>
        </div>
        <Link
          href="/convert-files"
          className="text-sm font-bold text-red-600 hover:underline whitespace-nowrap"
        >
          Launch Converter &rarr;
        </Link>
      </section>

      {/* Plain divided list for specialized studios (no repeated card boxes) */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
          Specialized Studios
        </h2>
        <ul className="divide-y divide-neutral-200 border-t border-b border-neutral-200 bg-white">
          {SPECIALIZED_STUDIOS.map((studio) => (
            <li key={studio.href}>
              <Link
                href={studio.href}
                className="group flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 py-4 px-2 hover:bg-red-50/40 transition-colors"
              >
                <div className="space-y-0.5 max-w-2xl">
                  <span className="text-base font-bold text-neutral-900 group-hover:text-red-600 transition-colors block">
                    {studio.title}
                  </span>
                  <span className="text-sm text-neutral-600 block">{studio.description}</span>
                </div>
                <span className="text-xs font-semibold text-red-600 whitespace-nowrap">
                  {studio.cta} &rarr;
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Plain specification list for architecture guarantees (0px radius) */}
      <section className="bg-red-50/30 border-t border-b border-red-200 py-6 px-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-red-700 mb-4">
          Architectural Guarantees
        </h3>
        <dl className="divide-y divide-red-200/70 text-xs text-neutral-700">
          <div className="py-2.5 flex flex-col sm:flex-row sm:gap-6">
            <dt className="font-bold text-neutral-900 sm:w-44 shrink-0">100% In-Browser</dt>
            <dd>Files execute on your device via Canvas, Web Workers, and WebAssembly with zero remote uploads.</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:gap-6">
            <dt className="font-bold text-neutral-900 sm:w-44 shrink-0">Direct Execution</dt>
            <dd>No accounts, daily quotas, or server queues. Processing runs at your hardware speed.</dd>
          </div>
          <div className="py-2.5 flex flex-col sm:flex-row sm:gap-6">
            <dt className="font-bold text-neutral-900 sm:w-44 shrink-0">Content-Validated</dt>
            <dd>Magic-byte header inspection verifies authentic file signatures before processing.</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
