import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import { business } from "@/config/business";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: `${business.name} | Farmaci në Durrës dhe Golem`,
    template: `%s | ${business.name}`,
  },
  description: business.description,
  openGraph: {
    type: "website",
    locale: "sq_AL",
    siteName: business.name,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#c6e7c9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
