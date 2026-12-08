import type { Metadata, Viewport } from "next";
import { Fredoka, Lexend, Nunito } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

const lexend = Lexend({
  variable: "--font-lexend",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const metadata: Metadata = {
  title: "NeoLab | Ayo Main Hitung Bareng Neo!",
  description:
    "Game latihan hitung seru untuk semua usia bersama robot Neo di Pulau Tambah, Gunung Kali, Menara Kraepelin, dan Kota Logika. Tanpa login, tanpa akun, langsung main.",
  appleWebApp: {
    capable: true,
    title: "NeoLab",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#6C5CE7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      data-theme="light"
      className={`${fredoka.variable} ${nunito.variable} ${lexend.variable} h-full antialiased`}
    >
      <body className="min-h-[100dvh] flex flex-col">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
