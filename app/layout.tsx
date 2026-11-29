import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-barlow",
});

const condensed = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-condensed",
});

export const metadata: Metadata = {
  title: "Roads Kill",
  description:
    "Estimated road traffic deaths by country, from the WHO Global Health Observatory.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${barlow.variable} ${condensed.variable} h-full`}>
      <body>
        <Suspense fallback={<div className="rk-boot" />}>
          <AntdRegistry>{children}</AntdRegistry>
        </Suspense>
      </body>
    </html>
  );
}
