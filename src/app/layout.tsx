import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-sans",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-tech",
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: "XÂY DỰNG CỬU LONG — Hệ thống Quản lý Công trình",
  description:
    "Chúng tôi hết lòng, chúng ta hài lòng — Nền tảng quản lý dự án xây dựng nhà ở, CRM tư vấn, báo cáo ảnh công trường và điều phối nội bộ.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/images/logo-cuu-long.png",
    apple: "/images/logo-cuu-long.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cửu Long XD",
  },
};

export const viewport: Viewport = {
  themeColor: "#071121",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnamPro.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#f8fafc] font-sans text-[#0f172a]">
        <PwaRegistrar />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
