import type { Metadata, Viewport } from "next";
import "@fontsource/karla/300.css";
import "@fontsource/karla/400.css";
import "@fontsource/karla/500.css";
import "@fontsource/karla/600.css";
import "@fontsource/karla/700.css";
import "@fontsource/karla/800.css";
import { AuthProvider } from "@/components/auth-provider";
import { DemoAutomation } from "@/components/demo-automation";
import { LangProvider } from "@/components/lang-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Toaster } from "@/components/ui";
import "./globals.css";

export const metadata: Metadata = {
  title: "京蝋燭なかむら · Kyo-rousoku Nakamura",
  description: "Handmade Japanese candles (wa-rōsoku) from a workshop in Fushimi, Kyoto. Demo site.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html data-scroll-behavior="smooth" lang="en">
      <body>
        <AuthProvider>
          <LangProvider>
            <SiteHeader />
            {children}
            <SiteFooter />
            <Toaster />
            <DemoAutomation />
          </LangProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
