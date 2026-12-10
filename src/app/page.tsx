import Link from "next/link";

const TOOLS = [
  {
    href: "/convert-files",
    title: "Convert Files",
    badge: "Hub Live",
    description: "Transform JPEG, PNG, WebP, SVG, archives, spreadsheets, eBooks, and PDFs locally inside your browser.",
    cta: "Open File Converter",
  },
  {
    href: "/application-studio",
    title: "Application Studio",
    badge: "Live",
    description: "Prepare photos and signatures for U.S. Visas, Passports, UPSC, and SSC applications with exact pixel and KB validation.",
    cta: "Open Application Studio",
  },
  {
    href: "/image-studio",
    title: "Image Studio",
    badge: "Live",
    description: "Resize, crop, and compress JPEG, PNG, and WebP images. Set exact dimensions, aspect ratio, or target file size (KB).",
    cta: "Open Image Studio",
  },
  {
    href: "/pdf-studio",
    title: "PDF Studio",
    badge: "Live",
    description: "Merge multiple PDFs, view page thumbnails, split pages, extract subsets, reorder, and rotate pages locally.",
    cta: "Open PDF Studio",
  },
  {
    href: "/extract-text",
    title: "Text Extraction",
    badge: "Live",
    description: "Extract text from digital PDFs page-by-page. Differentiates text-based from scanned PDFs honestly with direct export.",
    cta: "Open Text Extraction",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="text-center max-w-3xl mx-auto space-y-4 pt-4">
        <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
          Local-First &amp; Client-Side File Engine
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-neutral-900">
          Fix, convert, and compress files with <span className="text-red-600">zero upload privacy</span>.
        </h1>
        <p className="text-base sm:text-lg text-neutral-600 leading-relaxed">
          Solve immediate file requirements without accounts, paywalls, or sending your files to a server.
          Everything runs entirely inside your browser sandbox.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            className="group block p-6 bg-white rounded-xl border border-neutral-200 hover:border-red-600 transition-colors"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-neutral-900 group-hover:text-red-600 transition-colors">
                {tool.title}
              </h2>
              <span className="px-2 py-0.5 text-xs font-semibold rounded bg-red-50 text-red-700 border border-red-200">
                {tool.badge}
              </span>
            </div>
            <p className="text-sm text-neutral-600 mb-4 leading-relaxed">{tool.description}</p>
            <div className="text-xs text-red-600 font-semibold">{tool.cta} &rarr;</div>
          </Link>
        ))}
      </section>

      <section className="bg-red-50/40 border border-red-200 rounded-xl p-6 sm:p-8">
        <h3 className="text-xs font-bold uppercase tracking-wider text-red-700 mb-5">
          Architectural Transparency &amp; Guarantees
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-neutral-600 leading-relaxed">
          <div className="space-y-1.5">
            <div className="font-bold text-neutral-900 text-sm">100% In-Browser</div>
            <p>Files are processed on your device via Canvas, Web Workers, and WebAssembly. Zero remote uploads.</p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-neutral-900 text-sm">Instant &amp; Direct</div>
            <p>No daily conversion quotas, artificial delays, or email gates. Your machine executes at full speed.</p>
          </div>
          <div className="space-y-1.5">
            <div className="font-bold text-neutral-900 text-sm">Content-Validated</div>
            <p>Magic-byte header inspection verifies authentic file signatures, protecting against spoofed extensions.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
