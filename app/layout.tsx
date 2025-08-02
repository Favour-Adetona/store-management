import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "RETAIL OPERATIONS",
  description: "A comprehensive retail operations management system",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body
        className={inter.className}
        style={{
          minHeight: "100vh", // Ensure body takes the full height of the viewport
          backgroundImage: 'url("https://img.freepik.com/free-vector/black-dark-background-with-diagonal-line-stripes_1017-37482.jpg?t=st=1744441363~exp=1744444963~hmac=f7a7dfad4015a74b169535eef5dd0f0cf426cfe5bbbb69af13648947a11f7520&w=1380")',
          backgroundSize: "cover", // Ensure image covers the full screen
          backgroundPosition: "center", // Center the image
          backgroundAttachment: "fixed", // Keeps the image fixed during scroll
          backgroundColor: "#000", // Fallback color in case image doesn't load
        }}
      >
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
