"use client"

import type React from "react"
import { createContext, useContext, useState } from "react"
import type { CartItem, Order, User } from "./types"

interface PaymentMethod {
  id: string
  type: "card" | "paypal" | "apple_pay"
  name: string
  icon: string
}

interface PaymentContextType {
  paymentMethods: PaymentMethod[]
  selectedPaymentMethod: string
  setSelectedPaymentMethod: (id: string) => void
  processPayment: (orderData: {
    items: CartItem[]
    total: number
    shippingAddress: User["address"]
    paymentMethod: string
    cardDetails?: {
      number: string
      expiry: string
      cvv: string
      name: string
    }
  }) => Promise<{ success: boolean; orderId?: string; error?: string }>
  isProcessing: boolean
}

const PaymentContext = createContext<PaymentContextType | undefined>(undefined)

export function PaymentProvider({ children }: { children: React.ReactNode }) {
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("card")
  const [isProcessing, setIsProcessing] = useState(false)

  const paymentMethods: PaymentMethod[] = [
    { id: "card", type: "card", name: "Credit/Debit Card", icon: "💳" },
    { id: "paypal", type: "paypal", name: "PayPal", icon: "🅿️" },
    { id: "apple_pay", type: "apple_pay", name: "Apple Pay", icon: "🍎" },
  ]

  const processPayment = async (orderData: {
    items: CartItem[]
    total: number
    shippingAddress: User["address"]
    paymentMethod: string
    cardDetails?: {
      number: string
      expiry: string
      cvv: string
      name: string
    }
  }): Promise<{ success: boolean; orderId?: string; error?: string }> => {
    setIsProcessing(true)

    // Simulate payment processing delay
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Mock payment validation
    if (orderData.paymentMethod === "card" && orderData.cardDetails) {
      const { number, expiry, cvv, name } = orderData.cardDetails

      // Basic validation
      if (!number || number.length < 16) {
        setIsProcessing(false)
        return { success: false, error: "Invalid card number" }
      }
      if (!expiry || !expiry.includes("/")) {
        setIsProcessing(false)
        return { success: false, error: "Invalid expiry date" }
      }
      if (!cvv || cvv.length < 3) {
        setIsProcessing(false)
        return { success: false, error: "Invalid CVV" }
      }
      if (!name.trim()) {
        setIsProcessing(false)
        return { success: false, error: "Cardholder name is required" }
      }
    }

    // Simulate successful payment
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`

    // Store order in localStorage (in real app, this would be sent to backend)
    const order: Order = {
      id: orderId,
      userId: "current-user", // In real app, get from auth context
      items: orderData.items,
      total: orderData.total,
      status: "processing",
      createdAt: new Date(),
      shippingAddress: orderData.shippingAddress,
    }

    const existingOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    localStorage.setItem("orders", JSON.stringify([...existingOrders, order]))

    setIsProcessing(false)
    return { success: true, orderId }
  }

  return (
    <PaymentContext.Provider
      value={{
        paymentMethods,
        selectedPaymentMethod,
        setSelectedPaymentMethod,
        processPayment,
        isProcessing,
      }}
    >
      {children}
    </PaymentContext.Provider>
  )
}

export function usePayment() {
  const context = useContext(PaymentContext)
  if (context === undefined) {
    throw new Error("usePayment must be used within a PaymentProvider")
  }
  return context
}
