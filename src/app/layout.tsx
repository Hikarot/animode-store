import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { SupportChatWidget } from "@/components/SupportChatWidget";

export const metadata: Metadata = {
  title: "AniMode — Thế Giới Mô Hình Sưu Tầm Cao Cấp",
  description:
    "Chuyên Anime Figure, Gunpla, Resin GK và Die-cast chính hãng. Hỗ trợ giao ngay hàng có sẵn và Pre-order đặt cọc 30%.",
  icons: {
    icon: "/images/logo-animode.png",
    apple: "/images/logo-animode.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className="min-h-screen bg-[#090B10] text-slate-50 antialiased selection:bg-cyan-500/30 selection:text-cyan-200">
        <StoreProvider>
          {children}
          <SupportChatWidget />
        </StoreProvider>
      </body>
    </html>
  );
}
