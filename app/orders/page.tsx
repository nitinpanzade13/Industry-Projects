"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ArrowLeft, Package, Truck, CheckCircle, X, Eye } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Header } from "@/components/header"
import { useAuth } from "@/lib/auth-context"
import type { Order } from "@/lib/types"

export default function OrdersPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])

  useEffect(() => {
    if (!user) {
      router.push("/")
      return
    }

    const savedOrders = JSON.parse(localStorage.getItem("orders") || "[]")
    // Filter orders for current user (in real app, this would be done server-side)
    const userOrders = savedOrders.filter((order: Order) => order.userId === user.id || order.userId === "current-user")
    setOrders(userOrders)
  }, [user, router])

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "pending":
        return <Package className="w-4 h-4 text-yellow-600" />
      case "processing":
        return <Package className="w-4 h-4 text-blue-600" />
      case "shipped":
        return <Truck className="w-4 h-4 text-purple-600" />
      case "delivered":
        return <CheckCircle className="w-4 h-4 text-green-600" />
      case "cancelled":
        return <X className="w-4 h-4 text-red-600" />
      default:
        return <Package className="w-4 h-4 text-slate-600" />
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

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/account">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Account
              </Button>
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Order History</h1>
          </div>

          {orders.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Package className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-slate-900 mb-2">No orders yet</h2>
                <p className="text-slate-600 mb-6">When you place orders, they'll appear here.</p>
                <Link href="/">
                  <Button className="bg-slate-900 hover:bg-slate-800">Start Shopping</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {orders
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div>
                          <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                          <p className="text-sm text-slate-600">
                            Placed on {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge className={getStatusColor(order.status)}>
                            {getStatusIcon(order.status)}
                            <span className="ml-1 capitalize">{order.status}</span>
                          </Badge>
                          <Link href={`/orders/${order.id}`}>
                            <Button variant="outline" size="sm">
                              <Eye className="w-4 h-4 mr-2" />
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Order Items Preview */}
                        <div>
                          <h4 className="font-medium text-slate-900 mb-3">Items ({order.items.length})</h4>
                          <div className="space-y-2">
                            {order.items.slice(0, 2).map((item) => (
                              <div key={item.product.id} className="flex items-center gap-3">
                                <div className="relative w-12 h-12 bg-slate-50 rounded overflow-hidden flex-shrink-0">
                                  <Image
                                    src={item.product.image || "/placeholder.svg"}
                                    alt={item.product.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-slate-900 truncate">{item.product.name}</p>
                                  <p className="text-xs text-slate-600">Quantity: {item.quantity}</p>
                                </div>
                                <p className="text-sm font-medium">
                                  ${(item.product.price * item.quantity).toFixed(2)}
                                </p>
                              </div>
                            ))}
                            {order.items.length > 2 && (
                              <p className="text-xs text-slate-500 pl-15">+{order.items.length - 2} more items</p>
                            )}
                          </div>
                        </div>

                        {/* Order Summary */}
                        <div>
                          <h4 className="font-medium text-slate-900 mb-3">Order Summary</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-slate-600">Total</span>
                              <span className="font-semibold">${order.total.toFixed(2)}</span>
                            </div>
                            {order.shippingAddress && (
                              <div>
                                <span className="text-slate-600">Shipping to:</span>
                                <p className="text-slate-900">
                                  {order.shippingAddress.city}, {order.shippingAddress.state}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Order Actions */}
                      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200">
                        <div className="text-sm text-slate-600">
                          {order.status === "delivered" && "Delivered"}
                          {order.status === "shipped" && "In transit"}
                          {order.status === "processing" && "Being prepared"}
                          {order.status === "pending" && "Order received"}
                          {order.status === "cancelled" && "Order cancelled"}
                        </div>
                        <div className="flex gap-2">
                          {order.status === "delivered" && (
                            <Button variant="outline" size="sm">
                              Reorder
                            </Button>
                          )}
                          {(order.status === "pending" || order.status === "processing") && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700 bg-transparent"
                            >
                              Cancel Order
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
