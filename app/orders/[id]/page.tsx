"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Package, Truck, CheckCircle, X, MapPin, Calendar, CreditCard } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Header } from "@/components/header"
import { useAuth } from "@/lib/auth-context"
import type { Order } from "@/lib/types"

interface OrderDetailsPageProps {
  params: {
    id: string
  }
}

export default function OrderDetailsPage({ params }: OrderDetailsPageProps) {
  const { user } = useAuth()
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)

  useEffect(() => {
    if (!user) {
      router.push("/")
      return
    }

    const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    const foundOrder = savedOrders.find((o: Order) => o.id === params.id)

    if (!foundOrder || (foundOrder.userId !== user.id && foundOrder.userId !== "current-user")) {
      router.push("/orders")
      return
    }

    setOrder(foundOrder)
  }, [user, params.id, router])

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Package className="w-5 h-5 text-yellow-600" />
      case "processing":
        return <Package className="w-5 h-5 text-blue-600" />
      case "shipped":
        return <Truck className="w-5 h-5 text-purple-600" />
      case "delivered":
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case "cancelled":
        return <X className="w-5 h-5 text-red-600" />
      default:
        return <Package className="w-5 h-5 text-slate-600" />
    }
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "processing":
        return "bg-blue-100 text-blue-800"
      case "shipped":
        return "bg-purple-100 text-purple-800"
      case "delivered":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-slate-100 text-slate-800"
    }
  }

  if (!user || !order) {
    return null
  }

  const subtotal = order.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  const shipping = subtotal > 50 ? 0 : 9.99
  const tax = subtotal * 0.08

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/orders">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Orders
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Order Details</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Info */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Header */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Order #{order.id}</CardTitle>
                      <p className="text-slate-600 flex items-center gap-2 mt-1">
                        <Calendar className="w-4 h-4" />
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className={`${getStatusColor(order.status)} text-base px-3 py-1`}>
                      {getStatusIcon(order.status)}
                      <span className="ml-2 capitalize">{order.status}</span>
                    </Badge>
                  </div>
                </CardHeader>
              </Card>

              {/* Order Progress */}
              <Card>
                <CardHeader>
                  <CardTitle>Order Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          ["pending", "processing", "shipped", "delivered"].includes(order.status)
                            ? "bg-green-100 text-green-600"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Package className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-600 mt-2">Order Placed</p>
                    </div>
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        ["processing", "shipped", "delivered"].includes(order.status) ? "bg-green-200" : "bg-slate-200"
                      }`}
                    />
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          ["processing", "shipped", "delivered"].includes(order.status)
                            ? "bg-green-100 text-green-600"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Package className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-600 mt-2">Processing</p>
                    </div>
                    <div
                      className={`flex-1 h-1 mx-2 ${
                        ["shipped", "delivered"].includes(order.status) ? "bg-green-200" : "bg-slate-200"
                      }`}
                    />
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          ["shipped", "delivered"].includes(order.status)
                            ? "bg-green-100 text-green-600"
                            : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <Truck className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-600 mt-2">Shipped</p>
                    </div>
                    <div
                      className={`flex-1 h-1 mx-2 ${order.status === "delivered" ? "bg-green-200" : "bg-slate-200"}`}
                    />
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          order.status === "delivered" ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-400"
                        }`}
                      >
                        <CheckCircle className="w-5 h-5" />
                      </div>
                      <p className="text-xs text-slate-600 mt-2">Delivered</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Order Items */}
              <Card>
                <CardHeader>
                  <CardTitle>Items ({order.items.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {order.items.map((item) => (
                      <div key={item.product.id} className="flex gap-4">
                        <div className="relative w-20 h-20 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                          <Image
                            src={item.product.image || "/placeholder.svg"}
                            alt={item.product.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-slate-900">{item.product.name}</h4>
                          <p className="text-sm text-slate-600 mb-2">{item.product.category}</p>
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-slate-600">Quantity: {item.quantity}</p>
                            <p className="font-semibold">${(item.product.price * item.quantity).toFixed(2)}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Address */}
              {order.shippingAddress && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-slate-600">
                      <p>{order.shippingAddress.street}</p>
                      <p>
                        {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                      </p>
                      <p>{order.shippingAddress.country}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Shipping</span>
                    <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-600">Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>${order.total.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    Payment Method
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-600">Credit Card ending in ****</p>
                  <p className="text-sm text-green-600 mt-1">Payment confirmed</p>
                </CardContent>
              </Card>

              {/* Order Actions */}
              <div className="space-y-3">
                {order.status === "delivered" && (
                  <Button className="w-full bg-slate-900 hover:bg-slate-800">Reorder Items</Button>
                )}
                {(order.status === "pending" || order.status === "processing") && (
                  <Button variant="outline" className="w-full text-red-600 hover:text-red-700 bg-transparent">
                    Cancel Order
                  </Button>
                )}
                <Button variant="outline" className="w-full bg-transparent">
                  Contact Support
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
