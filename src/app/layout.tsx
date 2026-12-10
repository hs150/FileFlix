import type { Metadata } from "next";
import Link from "next/link";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "FileFix — Fast, Private, Free File Utility",
  description:
    "Fix, convert, compress, and organize everyday files directly in your browser. 100% private, zero server uploads.",
  icons: { icon: "data:," },
};

const NAV_LINKS = [
  { href: "/convert-files", label: "Convert Files" },
  { href: "/image-studio", label: "Image Studio" },
  { href: "/application-studio", label: "Application Studio" },
  { href: "/pdf-studio", label: "PDF Studio" },
  { href: "/extract-text", label: "Extract Text" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable}`}>
      <body className="min-h-screen flex flex-col bg-bg text-ink antialiased">
        <header className="border-b border-line bg-bg sticky top-0 z-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <Link href="/" className="text-lg font-bold tracking-tight text-accent">
              FileFix
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium text-ink overflow-x-auto">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-accent transition-colors whitespace-nowrap"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">
          {children}
        </main>

        <footer className="border-t border-line bg-bg py-5 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted">
            <p>© {new Date().getFullYear()} FileFix — Local browser execution, zero uploads.</p>
            <p className="font-mono">client-side · zero retention · no account</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
