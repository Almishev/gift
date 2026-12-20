import type { Metadata } from "next";
import { Cormorant_Garamond, Outfit } from "next/font/google";
import Nav from "@/components/Nav";
import Providers from "@/components/Providers";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
});

const sans = Outfit({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans",
});

export const metadata: Metadata = {
  title: {
    default: "Almishevi",
    template: "%s · Almishevi",
  },
  description:
    "A Christmas house for gift wishes. Ask for a present and tell us why it matters.",
  verification: {
    google: "wtLIBQEghTlML6Dvu060bUsCgjO6jcMElHjt0phyLyY",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const { locale, dictionary } = getDictionary("bg");
  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body>
        <Providers>
          <Nav locale={locale} messages={dictionary} />
          {children}
        </Providers>
      </body>
    </html>
  );
}
