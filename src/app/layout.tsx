import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Orkhan Live Life",
  description: "Şəxsi həyat idarəetmə tətbiqi - yuxu, kitab, qidalanma, aktivlik + AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az">
      <body className="min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-6 md:p-10 max-w-6xl mx-auto w-full">{children}</main>
        </div>
      </body>
    </html>
  );
}
