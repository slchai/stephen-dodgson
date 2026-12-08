import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Stephen Dodgson — Catalogue",
    template: "%s | Stephen Dodgson",
  },
  description: "Explore the compositions of Stephen Dodgson.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body>
        <header className="site-header">
          <Link className="wordmark" href="/">Stephen Dodgson</Link>
          <nav aria-label="Main navigation">
            <Link href="/catalogue">Catalogue</Link>
            <Link href="/news">News</Link>
            <a href="https://stephendodgson.com/">Current site</a>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">Staging site · Stephen Dodgson Charitable Trust</footer>
      </body>
    </html>
  );
}
