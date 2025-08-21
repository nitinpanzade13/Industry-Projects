import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { AuthProvider } from "@/lib/auth-context"
import { CartProvider } from "@/lib/cart-context"
import { PaymentProvider } from "@/lib/payment-context"
import "./globals.css"

export const metadata: Metadata = {
  title: "Modern Store - Premium Products for Your Lifestyle",
  description:
    "Discover amazing products with our curated collection of premium items designed to enhance your lifestyle.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
html {
  font-family: ${GeistSans.style.fontFamily};
  --font-sans: ${GeistSans.variable};
  --font-mono: ${GeistMono.variable};
}
        `}</style>
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <CartProvider>
            <PaymentProvider>{children}</PaymentProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
