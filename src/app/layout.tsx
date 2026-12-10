import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { BrandLogo } from "@/components/BrandLogo";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-mono",
});

export const viewport: Viewport = {
  themeColor: "#081C20",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: "FileFlix — Browser-Local File Converter, PDF, Image & Exam Photo Studio",
    template: "%s | FileFlix",
  },
  description:
    "Convert files, edit images, organize PDFs, extract PDF text, and check official exam or visa photo dimensions locally in your browser with zero server file uploads.",
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "FileFlix — Browser-Local File Converter, PDF, Image & Exam Photo Studio",
    description:
      "Convert 30+ archive, data, vector, eBook, image, and PDF workflows directly inside your browser without uploading files to external servers.",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "FileFlix browser-local file tools and conversion studio",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "FileFlix — Browser-Local File Converter & Studio",
    description:
      "Private in-browser file conversion, image optimization, PDF organization, text extraction, and photo requirement checks.",
    images: [DEFAULT_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const NAV_LINKS = [
  { href: "/convert-files", label: "Convert Files" },
  { href: "/image-studio", label: "Image Studio" },
  { href: "/application-studio", label: "Application Studio" },
  { href: "/pdf-studio", label: "PDF Studio" },
  { href: "/extract-text", label: "Extract Text" },
];

const FOOTER_LINKS = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/contact", label: "Contact" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-bg text-ink antialiased">
        <header className="border-b border-line bg-bg sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 md:py-0 md:h-14 flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-4">
            <Link
              href="/"
              aria-label="FileFlix home"
              className="shrink-0 w-fit focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <BrandLogo variant="light" size="md" />
            </Link>
            <nav
              aria-label="Primary navigation"
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 sm:gap-5 text-xs sm:text-sm font-medium text-ink"
            >
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="hover:text-accent transition-colors">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1 min-w-0 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
          {children}
        </main>

        <footer className="border-t border-line bg-bg py-6 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs text-muted">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Link href="/" aria-label="FileFlix home" className="shrink-0">
                <BrandLogo variant="light" size="sm" />
              </Link>
              <p>Browser-local file utilities. User files remain in browser memory with zero upload endpoints.</p>
            </div>
            <nav aria-label="Trust and legal links" className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium text-ink">
              {FOOTER_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="hover:text-accent transition-colors">
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}
