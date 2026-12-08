import type { Metadata } from "next"
import { Fraunces, Outfit } from "next/font/google"

import { StoreProvider } from "@/lib/store"

import "./globals.css"

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
})

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
})

export const metadata: Metadata = {
  title: {
    default: "Buildwise",
    template: "%s · Buildwise",
  },
  description:
    "Price a construction or interior project from city rates, compare full-scope bids, and fund each stage as the work is approved.",
  applicationName: "Buildwise",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#e4dccf] text-foreground">
        <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-background shadow-[0_0_0_1px_rgba(28,25,21,0.06)]">
          <StoreProvider>{children}</StoreProvider>
        </div>
      </body>
    </html>
  )
}
