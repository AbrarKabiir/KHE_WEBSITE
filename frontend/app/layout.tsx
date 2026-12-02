import type { Metadata } from "next";
import "@fontsource/baskervville/latin-400.css";
import "@fontsource/baskervville/latin-400-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "./globals.css";
import "./editorial.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./sanctuary.css";
import { Header, Footer } from "../components/Chrome";
import PageMotion from "../components/PageMotion";
import { DemoProvider } from "../components/DemoPreview";
export const metadata: Metadata = {
  ...(process.env.KHE_PUBLIC_ORIGIN
    ? {
        metadataBase: new URL(process.env.KHE_PUBLIC_ORIGIN),
        openGraph: {
          type: "website",
          title: "Kallyanpur Housing Estate",
          description:
            "A little heaven in the heart of Dhaka. Explore the estate and its photographic archive.",
          images: [
            {
              url: "/photos/estate-green.jpg",
              alt: "The playing field at Kallyanpur Housing Estate",
            },
          ],
        },
      }
    : {}),
  title: { default: "KHE — Kallyanpur Housing Estate", template: "%s · KHE" },
  description:
    "Explore the buildings, green spaces and community life of Kallyanpur Housing Estate in Dhaka, established in 1984.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <DemoProvider><Header />
        <PageMotion />
        <main id="main">{children}</main>
        <Footer /></DemoProvider>
      </body>
    </html>
  );
}
