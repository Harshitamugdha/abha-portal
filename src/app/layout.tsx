import type { Metadata } from "next";
import { Noto_Sans, Open_Sans } from "next/font/google";
import { SiteFooter } from "@/components/ui/site-footer";
import { SiteHeader } from "@/components/ui/site-header";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const openSans = Open_Sans({
  variable: "--font-english",
  subsets: ["latin"],
  axes: ["wdth"],
});

const notoSans = Noto_Sans({
  variable: "--font-noto",
  subsets: ["latin", "devanagari"],
});

export const metadata: Metadata = {
  title: "ABHA Health Portal",
  description: "Your health records from every hospital, shared only with your consent.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${openSans.variable} ${notoSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ToastProvider>
          <SiteHeader />
          <div id="content" className="flex flex-col flex-1" tabIndex={-1}>
            {children}
          </div>
          <SiteFooter />
        </ToastProvider>
      </body>
    </html>
  );
}
