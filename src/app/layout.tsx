import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "FileFix — Fast, Private, Free File Utility",
  description: "Fix, convert, compress, and organize everyday files directly in your browser. 100% private, zero server uploads for core tools.",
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
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-neutral-900 antialiased">
        <header className="border-b border-red-200 bg-white sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
            <Link href="/" className="text-xl font-extrabold tracking-tight text-red-600">
              FileFix
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium text-neutral-700 overflow-x-auto">
              {NAV_LINKS.map((item) => (
                <Link key={item.href} href={item.href} className="hover:text-red-600 transition-colors whitespace-nowrap">
                  {item.label}
                </Link>
              ))}
            </nav>
            <span className="hidden sm:inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
              100% In-Browser Privacy
            </span>
          </div>
        </header>

        <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 py-8 w-full">
          {children}
        </main>

        <footer className="border-t border-neutral-200 bg-white py-5 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-neutral-500">
            <p>© {new Date().getFullYear()} FileFix. Privacy-by-default file utility platform.</p>
            <p className="flex items-center gap-3">
              <span>Local-first processing</span>
              <span>•</span>
              <span>Zero server retention</span>
              <span>•</span>
              <span>No registration needed</span>
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
