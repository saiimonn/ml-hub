import type { Metadata } from "next";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import Nav from "./components/nav";
import Footer from "./components/footer";
import SmoothScroll from "./components/smooth-scroll";
const satoshi = localFont({
  src: "../public/fonts/Satoshi-Variable.woff2",
  weight: "300 900",
  display: "swap",
});
export const metadata: Metadata = {
  title: "ML Hub · Interactive machine learning",
  description:
    "Explore how models read text, photos and sketches. Train a classifier or see inside a neural network.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body id="top" className={satoshi.className}>
        <SmoothScroll />
        <Nav />
        {children}
        <Footer />
      </body>
    </html>
  );
}
