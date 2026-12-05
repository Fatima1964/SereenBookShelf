import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Super Kids | Sereen’s Bookshelf",
  description: "Read Super Kids, explore its illustrated pages, and record the author's narration.",
  icons: { icon: "/favicon.svg" }
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return <html lang="en"><body>{children}</body></html>;
}
