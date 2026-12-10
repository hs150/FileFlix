import Link from "next/link";

const WORKSPACES = [
  {
    href: "/convert-files",
    name: "Convert Files",
    note: "Format conversion hub",
    formats: "ZIP TAR GZ CSV JSON YAML XML XLSX SVG ICO EPUB CBZ PDF",
  },
  {
    href: "/application-studio",
    name: "Application Studio",
    note: "Preset photo & signature sizing",
    formats: "DS-160 · Passport · Schengen · UPSC · SSC",
  },
  {
    href: "/image-studio",
    name: "Image Studio",
    note: "Resize, crop, target KB compression",
    formats: "JPG · PNG · WebP · GIF",
  },
  {
    href: "/pdf-studio",
    name: "PDF Studio",
    note: "Merge, thumbnail sort, rotate, split",
    formats: "PDF",
  },
  {
    href: "/extract-text",
    name: "Text Extraction",
    note: "Digital text extraction & scan check",
    formats: "PDF → TXT",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-14 max-w-4xl">
      <section className="text-left space-y-4 pt-6">
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-ink leading-[1.08]">
          Local file tools that never leave your browser.
        </h1>
        <p className="text-base text-muted max-w-xl leading-relaxed">
          Convert archives, data, images, and PDFs directly in browser memory. No accounts, no uploads.
        </p>
        <div className="flex flex-wrap items-center gap-6 pt-2">
          <Link
            href="/convert-files"
            className="inline-block px-5 py-2.5 bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
          >
            Open Converter
          </Link>
          <Link
            href="/pdf-studio"
            className="text-sm font-semibold text-ink hover:text-accent underline underline-offset-4 transition-colors"
          >
            Organize a PDF &rarr;
          </Link>
        </div>
      </section>

      <section aria-label="Available tools" className="space-y-1">
        {WORKSPACES.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="group grid grid-cols-1 sm:grid-cols-12 gap-2 py-4 px-3 -mx-3 hover:bg-surface transition-colors items-baseline"
          >
            <span className="sm:col-span-4 text-base font-semibold text-ink group-hover:text-accent">
              {item.name}
            </span>
            <span className="sm:col-span-4 text-sm text-muted">{item.note}</span>
            <span className="sm:col-span-4 font-mono text-xs text-muted sm:text-right">
              {item.formats}
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
